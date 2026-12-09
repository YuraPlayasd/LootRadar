/**
 * LootRadar — Інтерактивний віджет «Планувальник бюджету Steam Sale»
 * Самостійна робота: локальна база 540 позицій Steam (ігри, видання, DLC, бандли) із 5-річною історією цін,
 * 5 окремих типів розпродажів (Тижневий, Весняний, Літній, Осінній, Зимовий),
 * автопідтягування Wishlist, випадаючий список видань і DLC на картці гри,
 * власна поправка на обмін валют та прогноз падіння ціни лише за наявним прапорцем.
 * Стек: Vanilla JavaScript (ES6+, IIFE-ізоляція, XSS-safe DOM API) + Tailwind CSS + a11y
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. Конфігурація бізнес-правил та обмежень (Defensive Guards)
  // ==========================================================================

  const LIMITS = Object.freeze({
    MAX_GAMES: 50,
    MIN_CUSTOM_PRICE: 50,
    MAX_CUSTOM_PRICE: 10000,
    MIN_FX_RATE: 0,
    MAX_FX_RATE: 15,
    SUGGESTIONS_LIMIT: 8
  });

  const SALE_TIERS = Object.freeze({
    weekly: {
      label: 'Тижневий / тематичний розпродаж Steam',
      shortLabel: 'Тижневий розпродаж'
    },
    spring: {
      label: 'Весняний розпродаж (Steam Spring Sale)',
      shortLabel: 'Spring Sale'
    },
    summer: {
      label: 'Літній розпродаж (Steam Summer Sale)',
      shortLabel: 'Summer Sale'
    },
    autumn: {
      label: 'Осінній розпродаж (Steam Autumn Sale)',
      shortLabel: 'Autumn Sale'
    },
    winter: {
      label: 'Зимовий розпродаж (Steam Winter Sale)',
      shortLabel: 'Winter Sale'
    }
  });

  const KIND_META = Object.freeze({
    game: { label: 'Гра', pillClass: '' },
    edition: { label: 'Видання', pillClass: 'bg-purple-500/15 border-purple-500/35 text-purple-700 dark:text-purple-200' },
    dlc: { label: 'DLC', pillClass: 'bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-200' },
    bundle: { label: 'Бандл', pillClass: 'bg-cyan-500/15 border-cyan-500/35 text-cyan-700 dark:text-cyan-200' }
  });

  const FIELD_STATE_CLASSES = {
    neutral: [
      'border-subtle',
      'hover:border-brand/60',
      'focus:border-brand',
      'focus:ring-2',
      'focus:ring-brand/25'
    ],
    error: [
      'border-red-500',
      'hover:border-red-400',
      'ring-1',
      'ring-red-500/25',
      'focus:border-red-500',
      'focus:ring-2',
      'focus:ring-red-500/35'
    ],
    success: [
      'border-brand',
      'hover:border-brand-hover',
      'ring-1',
      'ring-brand/25',
      'focus:border-brand',
      'focus:ring-2',
      'focus:ring-brand/30'
    ]
  };

  const ALL_FIELD_STATE_CLASSES = Array.from(
    new Set([
      ...FIELD_STATE_CLASSES.neutral,
      ...FIELD_STATE_CLASSES.error,
      ...FIELD_STATE_CLASSES.success
    ])
  );

  const STRICT_NUMBER_REGEX = /^[+-]?\d+(?:[.,]\d+)?$/;

  // ==========================================================================
  // 2. Індексація локальної бази (ігри, видання, DLC, бандли)
  // ==========================================================================

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/['’`".,:;!?()\-_/\\]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  let RAW_DB = [];
  let INDEXED_DB = [];
  const DB_BY_ID = new Map();
  const DB_BY_NORM_TITLE = new Map();
  const EDITIONS_BY_ROOT = new Map();
  const DLCS_BY_ROOT = new Map();

  function rebuildDbIndex() {
    RAW_DB = Array.isArray(window.LOOTRADAR_GAMES_DB) ? window.LOOTRADAR_GAMES_DB : [];
    DB_BY_ID.clear();
    DB_BY_NORM_TITLE.clear();
    EDITIONS_BY_ROOT.clear();
    DLCS_BY_ROOT.clear();

    INDEXED_DB = RAW_DB.map(function (entry) {
      const normTitle = normalizeText(entry.title);
      const normAliases = Array.isArray(entry.aliases) ? entry.aliases.map(normalizeText) : [];
      const normGenre = normalizeText(entry.genre);
      const kindMeta = KIND_META[entry.kind] || KIND_META.game;
      const record = {
        entry: entry,
        normTitle: normTitle,
        titleWords: normTitle.split(' '),
        normAliases: normAliases,
        normGenre: normGenre,
        normKind: normalizeText(kindMeta.label)
      };
      DB_BY_ID.set(entry.id, entry);
      DB_BY_NORM_TITLE.set(normTitle, entry);

      if (entry.kind === 'edition' && entry.parentId) {
        if (!EDITIONS_BY_ROOT.has(entry.parentId)) EDITIONS_BY_ROOT.set(entry.parentId, []);
        EDITIONS_BY_ROOT.get(entry.parentId).push(entry);
      } else if (entry.kind === 'dlc' && entry.parentId) {
        if (!DLCS_BY_ROOT.has(entry.parentId)) DLCS_BY_ROOT.set(entry.parentId, []);
        DLCS_BY_ROOT.get(entry.parentId).push(entry);
      }

      return record;
    });

    // Додаємо базову гру першою до списку видань для кожного parentId
    EDITIONS_BY_ROOT.forEach(function (edList, rootId) {
      const baseGame = DB_BY_ID.get(rootId);
      if (baseGame) {
        edList.unshift(baseGame);
      }
      edList.sort(function (a, b) {
        return a.basePrice - b.basePrice;
      });
    });
  }

  rebuildDbIndex();

  function getRootGameId(item) {
    if (!item || item.isCustom) return null;
    if (item.kind === 'edition' && item.parentId) return item.parentId;
    if (item.kind === 'game') return item.id;
    return null;
  }

  function getEditionsForItem(item) {
    const rootId = getRootGameId(item);
    if (!rootId) return [];
    const list = EDITIONS_BY_ROOT.get(rootId);
    return list && list.length > 1 ? list : [];
  }

  function getDlcsForItem(item) {
    const rootId = getRootGameId(item);
    if (!rootId) return [];
    return DLCS_BY_ROOT.get(rootId) || [];
  }

  function searchCatalog(rawQuery, limit) {
    const maxItems = limit || LIMITS.SUGGESTIONS_LIMIT;
    const normQuery = normalizeText(rawQuery);

    if (!normQuery) {
      return RAW_DB.filter(function (g) {
        return g.kind === 'game';
      }).slice(0, maxItems);
    }

    const scored = [];
    for (let i = 0; i < INDEXED_DB.length; i++) {
      const rec = INDEXED_DB[i];
      let score = 0;

      if (rec.normTitle === normQuery || rec.normAliases.indexOf(normQuery) !== -1) {
        score = 100;
      } else if (
        rec.normTitle.indexOf(normQuery) === 0 ||
        rec.normAliases.some(function (a) { return a.indexOf(normQuery) === 0; })
      ) {
        score = 80;
      } else if (
        rec.titleWords.some(function (w) { return w.indexOf(normQuery) === 0; }) ||
        rec.normAliases.some(function (a) {
          return a.split(' ').some(function (w) { return w.indexOf(normQuery) === 0; });
        })
      ) {
        score = 60;
      } else if (
        rec.normTitle.indexOf(normQuery) !== -1 ||
        rec.normAliases.some(function (a) { return a.indexOf(normQuery) !== -1; })
      ) {
        score = 40;
      } else if (rec.normGenre.indexOf(normQuery) !== -1 || rec.normKind.indexOf(normQuery) !== -1) {
        score = 20;
      }

      if (score > 0) {
        // Невеликий пріоритет базових ігор/бандлів над окремими DLC при рівному score
        const kindBonus = rec.entry.kind === 'game' ? 2 : (rec.entry.kind === 'bundle' ? 1 : 0);
        scored.push({ entry: rec.entry, score: score + kindBonus });
      }
    }

    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.entry.title.localeCompare(b.entry.title);
    });

    return scored.slice(0, maxItems).map(function (item) {
      return item.entry;
    });
  }

  function findExactDbMatch(rawQuery) {
    const normQuery = normalizeText(rawQuery);
    if (!normQuery) return null;

    if (DB_BY_NORM_TITLE.has(normQuery)) {
      return DB_BY_NORM_TITLE.get(normQuery);
    }

    for (let i = 0; i < INDEXED_DB.length; i++) {
      if (INDEXED_DB[i].normAliases.indexOf(normQuery) !== -1) {
        return INDEXED_DB[i].entry;
      }
    }
    return null;
  }

  // ==========================================================================
  // 3. Чисті функції форматування, валідації та розрахунку (Pure Functions)
  // ==========================================================================

  function formatUAH(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
      return '—';
    }
    return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₴';
  }

  function formatUAHRange(minAmount, maxAmount) {
    if (
      typeof minAmount !== 'number' || !Number.isFinite(minAmount) ||
      typeof maxAmount !== 'number' || !Number.isFinite(maxAmount)
    ) {
      return '—';
    }
    const lo = Math.round(Math.min(minAmount, maxAmount));
    const hi = Math.round(Math.max(minAmount, maxAmount));
    if (lo === hi) {
      return formatUAH(lo);
    }
    const loStr = lo.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const hiStr = hi.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return loStr + ' – ' + hiStr + ' ₴';
  }

  function formatPercent(val) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return '0%';
    return (Math.round(val * 100) / 100) + '%';
  }

  function formatDiscountRange(minPct, maxPct) {
    const lo = Math.max(0, Math.round(Math.min(minPct, maxPct)));
    const hi = Math.max(lo, Math.round(Math.max(minPct, maxPct)));
    if (lo === 0 && hi === 0) return '0%';
    if (lo === hi) return '-' + lo + '%';
    return '-' + lo + '%…-' + hi + '%';
  }

  function pluralizeItems(count) {
    const abs = Math.abs(Math.floor(count));
    const mod100 = abs % 100;
    const mod10 = abs % 10;
    if (mod100 >= 11 && mod100 <= 19) return abs + ' позицій';
    if (mod10 === 1) return abs + ' позиція';
    if (mod10 >= 2 && mod10 <= 4) return abs + ' позиції';
    return abs + ' позицій';
  }

  function parseNumericInput(rawValue) {
    const trimmed = String(rawValue == null ? '' : rawValue).trim();
    if (!trimmed) return { ok: false, reason: 'empty', value: NaN };
    if (!STRICT_NUMBER_REGEX.test(trimmed)) return { ok: false, reason: 'format', value: NaN };
    const num = Number(trimmed.replace(',', '.'));
    if (!Number.isFinite(num)) return { ok: false, reason: 'not_finite', value: NaN };
    return { ok: true, reason: null, value: num };
  }

  function validateFxRate(rawValue) {
    const parsed = parseNumericInput(rawValue);
    if (!parsed.ok) {
      if (parsed.reason === 'empty') {
        return {
          valid: false,
          value: NaN,
          message: 'Вкажіть відсоток поправки на обмін валют (від 0% до 15%).'
        };
      }
      return {
        valid: false,
        value: NaN,
        message: 'Введіть коректне число (наприклад: 0, 2.5 або 3).'
      };
    }
    if (parsed.value < LIMITS.MIN_FX_RATE) {
      return {
        valid: false,
        value: NaN,
        message: 'Поправка на обмін валют не може бути від’ємною (мінімум 0%).'
      };
    }
    if (parsed.value > LIMITS.MAX_FX_RATE) {
      return {
        valid: false,
        value: NaN,
        message: 'Максимальна допустима поправка на конвертацію — 15%.'
      };
    }
    return { valid: true, value: Math.round(parsed.value * 100) / 100, message: '' };
  }

  function validateCustomPrice(rawValue) {
    const parsed = parseNumericInput(rawValue);
    if (!parsed.ok) {
      return {
        valid: false,
        value: NaN,
        message: 'Введіть базову ціну гри числом у гривнях (50–10 000 ₴).'
      };
    }
    if (parsed.value < LIMITS.MIN_CUSTOM_PRICE || parsed.value > LIMITS.MAX_CUSTOM_PRICE) {
      return {
        valid: false,
        value: NaN,
        message: 'Базова ціна має бути в межах від 50 до 10 000 ₴.'
      };
    }
    return { valid: true, value: Math.round(parsed.value), message: '' };
  }

  function cloneDbItem(dbEntry, fromWishlist) {
    return {
      id: dbEntry.id,
      title: dbEntry.title,
      kind: dbEntry.kind || 'game',
      parentId: dbEntry.parentId || null,
      editionLabel: dbEntry.editionLabel || null,
      genre: dbEntry.genre,
      basePrice: dbEntry.basePrice,
      currentPrice: dbEntry.currentPrice != null ? Number(dbEntry.currentPrice) : null,
      isHistoricalLow: Boolean(dbEntry.isHistoricalLow),
      historicalLow: dbEntry.historicalLow
        ? {
            price: Number(dbEntry.historicalLow.price),
            date: dbEntry.historicalLow.date || '',
            discountPct: Number(dbEntry.historicalLow.discountPct) || 0
          }
        : null,
      priceHistory: Array.isArray(dbEntry.priceHistory)
        ? dbEntry.priceHistory.map(function (pt) {
            return { date: pt.date, price: Number(pt.price), event: pt.event || '' };
          })
        : [],
      sales: {
        weekly: dbEntry.sales.weekly.slice(),
        spring: dbEntry.sales.spring.slice(),
        summer: dbEntry.sales.summer.slice(),
        autumn: dbEntry.sales.autumn.slice(),
        winter: dbEntry.sales.winter.slice()
      },
      priceDecay: dbEntry.priceDecay
        ? {
            dropsEachSale: Boolean(dbEntry.priceDecay.dropsEachSale),
            stepPct: Number(dbEntry.priceDecay.stepPct) || 0,
            floorPrice: dbEntry.priceDecay.floorPrice != null ? Number(dbEntry.priceDecay.floorPrice) : null
          }
        : { dropsEachSale: false, stepPct: 0, floorPrice: null },
      fromWishlist: Boolean(fromWishlist),
      isCustom: false
    };
  }

  /**
   * Аналіз реальної 5-річної історії цін (2022–2026) для однієї позиції:
   * обчислює підтверджений 5-річний мінімум, кількість точок та емпіричний тренд зниження.
   */
  function analyzeFiveYearHistory(item) {
    const pts = Array.isArray(item.priceHistory) ? item.priceHistory : [];
    const base = Math.max(1, Number(item.basePrice) || 1);
    let minPrice = item.historicalLow && Number.isFinite(item.historicalLow.price)
      ? item.historicalLow.price
      : null;
    let minDate = (item.historicalLow && item.historicalLow.date) || '';

    const discountedPts = [];
    pts.forEach(function (pt) {
      const p = Number(pt.price);
      if (!Number.isFinite(p) || p < 0) return;
      if (minPrice === null || p < minPrice) {
        minPrice = p;
        minDate = pt.date || minDate;
      }
      if (p < base) discountedPts.push(p);
    });

    if (minPrice === null) {
      const summerMin = (item.sales && item.sales.summer && item.sales.summer[0]) || base;
      minPrice = summerMin;
    }

    // Емпіричний крок падіння з 5-річної кривої (порівняння ранніх і останніх акцій)
    let empiricalStepPct = 0;
    if (discountedPts.length >= 4) {
      const earlyAvg = (discountedPts[0] + discountedPts[1]) / 2;
      const lateAvg = (discountedPts[discountedPts.length - 2] + discountedPts[discountedPts.length - 1]) / 2;
      if (earlyAvg > 0 && lateAvg < earlyAvg) {
        empiricalStepPct = Math.min(20, Math.max(3, Math.round(((earlyAvg - lateAvg) / earlyAvg) * 35)));
      }
    }

    return {
      pointsCount: pts.length,
      minPrice5y: Math.max(0, Math.round(minPrice)),
      minDate5y: minDate,
      empiricalStepPct: empiricalStepPct,
      hasRealHistory: pts.length >= 3
    };
  }

  function buildCustomGameRecord(title, basePrice, options) {
    const opts = options || {};
    const cleanTitle = String(title || '').trim().slice(0, 80);
    const price = Math.max(LIMITS.MIN_CUSTOM_PRICE, Math.round(basePrice));
    const slug = normalizeText(cleanTitle).replace(/\s+/g, '-') || ('custom-' + Date.now());
    const id = opts.id || ('custom-' + slug);

    function pair(loR, hiR) {
      const lo = Math.max(15, Math.round(price * loR));
      const hi = Math.max(lo, Math.round(price * hiR));
      return [lo, hi];
    }

    return {
      id: id,
      title: cleanTitle,
      kind: 'game',
      parentId: null,
      editionLabel: null,
      genre: opts.genre || 'Власна гра',
      basePrice: price,
      sales: {
        weekly: pair(0.70, 0.85),
        spring: pair(0.55, 0.72),
        summer: pair(0.48, 0.65),
        autumn: pair(0.52, 0.70),
        winter: pair(0.45, 0.62)
      },
      // Для власноруч доданої гри немає підтвердженої історії — сайт не вигадує майбутнє падіння ціни
      priceDecay: {
        dropsEachSale: false,
        stepPct: 0,
        floorPrice: null
      },
      fromWishlist: Boolean(opts.fromWishlist),
      isCustom: !opts.fromWishlist
    };
  }

  function enrichWishlistItem(wlItem) {
    if (!wlItem || !wlItem.title) return null;
    const byId = wlItem.id ? DB_BY_ID.get(wlItem.id) : null;
    const byTitle = DB_BY_NORM_TITLE.get(normalizeText(wlItem.title));
    const matched = byId || byTitle;
    if (matched) {
      return cloneDbItem(matched, true);
    }
    const basePrice = Number(wlItem.oldPrice) || Number(wlItem.currentPrice) || 699;
    return buildCustomGameRecord(wlItem.title, basePrice, {
      id: wlItem.id || undefined,
      genre: wlItem.tag || 'Steam Wishlist',
      fromWishlist: true
    });
  }

  /**
   * Чистий розрахунок діапазону цін для однієї позиції (гри, видання, DLC або бандла)
   * із урахуванням конкретного сезонного розпродажу та прапорця падіння ціни (priceDecay).
   */
  function calculateItemRange(item, options) {
    const tierKey = SALE_TIERS[options.saleTier] ? options.saleTier : 'summer';
    const rawRange = (item.sales && item.sales[tierKey]) || [item.basePrice, item.basePrice];
    const rawMin = rawRange[0];
    const rawMax = rawRange[1];
    const fullPrice = Math.max(1, item.basePrice);

    const hist5y = analyzeFiveYearHistory(item);
    const decay = item.priceDecay || { dropsEachSale: false, stepPct: 0, floorPrice: null };
    const effectiveStepPct = decay.dropsEachSale && decay.stepPct > 0
      ? decay.stepPct
      : hist5y.empiricalStepPct;
    const hasDecayFlag = Boolean(effectiveStepPct > 0);
    const cycles = Math.max(1, Math.min(2, Number(options.decayCycles) || 1));

    // Нижня межа поточного циклу узгоджена з підтвердженим 5-річним Historical Low
    let saleMin = hist5y.hasRealHistory ? Math.max(hist5y.minPrice5y, rawMin) : rawMin;
    let saleMax = Math.max(saleMin, rawMax);
    let decayApplied = false;

    // Застосовуємо прогноз падіння для ігор із прапорцем priceDecay або підтвердженим 5-річним низхідним трендом
    if (options.applyPriceDecay && hasDecayFlag) {
      const factor = Math.pow(1 - effectiveStepPct / 100, cycles);
      const floor = decay.floorPrice != null
        ? Math.max(0, decay.floorPrice)
        : Math.max(0, Math.round(hist5y.minPrice5y * 0.8));

      saleMin = Math.max(floor, Math.round(saleMin * factor));
      saleMax = Math.max(saleMin, Math.max(floor, Math.round(saleMax * factor)));
      decayApplied = saleMin < rawMin || saleMax < rawMax;
    }

    const discMinPct = Math.max(0, Math.round((1 - saleMax / fullPrice) * 100));
    const discMaxPct = Math.max(discMinPct, Math.round((1 - saleMin / fullPrice) * 100));

    return {
      item: item,
      fullPrice: fullPrice,
      rawMin: rawMin,
      rawMax: rawMax,
      saleMin: saleMin,
      saleMax: saleMax,
      discMinPct: discMinPct,
      discMaxPct: discMaxPct,
      hasDecayFlag: hasDecayFlag,
      decayStepPct: hasDecayFlag ? effectiveStepPct : 0,
      decayApplied: decayApplied,
      hist5y: hist5y
    };
  }

  /**
   * Чистий розрахунок бюджету для всього списку обраних позицій (Pure Function)
   */
  function calculatePortfolioForecast(selectedItems, options) {
    const tierKey = SALE_TIERS[options.saleTier] ? options.saleTier : 'summer';
    const fxRatePct = Math.max(
      LIMITS.MIN_FX_RATE,
      Math.min(LIMITS.MAX_FX_RATE, Number(options.fxRatePct) || 0)
    );

    let fullTotal = 0;
    let subMin = 0;
    let subMax = 0;
    let histLowTotal = 0;
    let totalHistoryPoints = 0;
    let decayingCount = 0;
    let decayAppliedCount = 0;

    const calculated = selectedItems.map(function (entry) {
      const res = calculateItemRange(entry, options);
      fullTotal += res.fullPrice;
      subMin += res.saleMin;
      subMax += res.saleMax;
      histLowTotal += res.hist5y ? res.hist5y.minPrice5y : res.saleMin;
      totalHistoryPoints += res.hist5y ? res.hist5y.pointsCount : 0;
      if (res.hasDecayFlag) decayingCount += 1;
      if (res.decayApplied) decayAppliedCount += 1;
      return res;
    });

    const fxMin = Math.round(subMin * (fxRatePct / 100));
    const fxMax = Math.round(subMax * (fxRatePct / 100));
    const histLowFinal = histLowTotal + Math.round(histLowTotal * (fxRatePct / 100));

    const finalMin = subMin + fxMin;
    const finalMax = subMax + fxMax;
    const avgFinal = Math.round((finalMin + finalMax) / 2);

    const savingsMin = Math.max(0, fullTotal - finalMax);
    const savingsMax = Math.max(0, fullTotal - finalMin);

    const safeFull = Math.max(1, fullTotal);
    const netDiscMin = Math.max(0, Math.round((1 - finalMax / safeFull) * 100));
    const netDiscMax = Math.max(netDiscMin, Math.round((1 - finalMin / safeFull) * 100));
    const avgDiscPct = Math.max(0, Math.min(95, Math.round((1 - avgFinal / safeFull) * 100)));

    return {
      tierKey: tierKey,
      tierLabel: SALE_TIERS[tierKey].label,
      tierShortLabel: SALE_TIERS[tierKey].shortLabel,
      count: calculated.length,
      items: calculated,
      fullTotal: fullTotal,
      subMin: subMin,
      subMax: subMax,
      fxRatePct: fxRatePct,
      fxMin: fxMin,
      fxMax: fxMax,
      finalMin: finalMin,
      finalMax: finalMax,
      avgFinal: avgFinal,
      histLowTotal: histLowTotal,
      histLowFinal: histLowFinal,
      totalHistoryPoints: totalHistoryPoints,
      savingsMin: savingsMin,
      savingsMax: savingsMax,
      netDiscMin: netDiscMin,
      netDiscMax: netDiscMax,
      avgDiscPct: avgDiscPct,
      applyPriceDecay: Boolean(options.applyPriceDecay),
      decayCycles: Number(options.decayCycles) || 1,
      decayingCount: decayingCount,
      decayAppliedCount: decayAppliedCount
    };
  }

  // ==========================================================================
  // 4. Утиліти DOM та буфера обміну (XSS-Safe, без innerHTML)
  // ==========================================================================

  function setFieldVisualState(inputEl, state) {
    if (!inputEl) return;
    ALL_FIELD_STATE_CLASSES.forEach(function (cls) {
      inputEl.classList.remove(cls);
    });
    const targetClasses = FIELD_STATE_CLASSES[state] || FIELD_STATE_CLASSES.neutral;
    targetClasses.forEach(function (cls) {
      inputEl.classList.add(cls);
    });
    inputEl.setAttribute('aria-invalid', state === 'error' ? 'true' : 'false');
  }

  function setInlineError(errorEl, message) {
    if (!errorEl) return;
    const textSpan = errorEl.querySelector('[data-calc-msg-text]') || errorEl;
    if (message) {
      textSpan.textContent = message;
      errorEl.classList.remove('hidden');
      errorEl.classList.add('flex');
    } else {
      textSpan.textContent = '';
      errorEl.classList.add('hidden');
      errorEl.classList.remove('flex');
    }
  }

  function getLootRadarApi() {
    try {
      if (typeof LootRadar !== 'undefined' && LootRadar && LootRadar.auth && LootRadar.wishlist) {
        return LootRadar;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopyText(text);
      });
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(copied);
    } catch (_) {
      return false;
    }
  }

  function createCloseIconSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'w-4 h-4 pointer-events-none');

    const l1 = document.createElementNS(svgNS, 'line');
    l1.setAttribute('x1', '5');
    l1.setAttribute('y1', '5');
    l1.setAttribute('x2', '15');
    l1.setAttribute('y2', '15');

    const l2 = document.createElementNS(svgNS, 'line');
    l2.setAttribute('x1', '15');
    l2.setAttribute('y1', '5');
    l2.setAttribute('x2', '5');
    l2.setAttribute('y2', '15');

    svg.appendChild(l1);
    svg.appendChild(l2);
    return svg;
  }

  function createChevronIconSvg(isOpen) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'w-3.5 h-3.5 pointer-events-none transition-transform ' + (isOpen ? 'rotate-180' : ''));

    const poly = document.createElementNS(svgNS, 'polyline');
    poly.setAttribute('points', '5 7.5 10 12.5 15 7.5');
    svg.appendChild(poly);
    return svg;
  }

  // ==========================================================================
  // 5. Ініціалізація віджета (Multi-instance Architecture)
  // ==========================================================================

  function initCalculatorWidget(rootEl) {
    if (!rootEl || rootEl.dataset.lrCalcInitialized === 'true') return;
    rootEl.dataset.lrCalcInitialized = 'true';

    // Ліва половина
    const dbCountEl = rootEl.querySelector('[data-calc-db-count]');
    const listCountEl = rootEl.querySelector('[data-calc-list-count]');
    const wishlistStatusEl = rootEl.querySelector('[data-calc-wishlist-status]');
    const syncWishlistBtn = rootEl.querySelector('[data-calc-sync-wishlist]');
    const syncWishlistLabel = rootEl.querySelector('[data-calc-sync-label]');

    const searchInput = rootEl.querySelector('[data-calc-search-input]');
    const addBtn = rootEl.querySelector('[data-calc-add-btn]');
    const suggestionsEl = rootEl.querySelector('[data-calc-suggestions]');

    const customRowEl = rootEl.querySelector('[data-calc-custom-row]');
    const customTitleEl = rootEl.querySelector('[data-calc-custom-title]');
    const customPriceInput = rootEl.querySelector('[data-calc-custom-price]');
    const customErrorEl = rootEl.querySelector('[data-calc-custom-error]');
    const customConfirmBtn = rootEl.querySelector('[data-calc-custom-confirm]');
    const customCancelBtn = rootEl.querySelector('[data-calc-custom-cancel]');

    const searchFeedbackEl = rootEl.querySelector('[data-calc-search-feedback]');
    const clearBtn = rootEl.querySelector('[data-calc-clear]');
    const emptyStateEl = rootEl.querySelector('[data-calc-empty-state]');
    const gamesListEl = rootEl.querySelector('[data-calc-games-list]');

    // Права половина (максимально лаконічні налаштування)
    const formEl = rootEl.querySelector('[data-calc-form]');
    const tierSelect = rootEl.querySelector('[data-calc-tier]');
    const fxBadgeEl = rootEl.querySelector('[data-calc-fx-badge]');
    const fxChips = Array.from(rootEl.querySelectorAll('[data-calc-fx-chip]'));
    const fxInput = rootEl.querySelector('[data-calc-fx-input]');
    const fxErrorEl = rootEl.querySelector('[data-calc-fx-error]');

    const decayCheckbox = rootEl.querySelector('[data-calc-decay]');
    const decayHintEl = rootEl.querySelector('[data-calc-decay-hint]');
    const decayCyclesRow = rootEl.querySelector('[data-calc-decay-cycles-row]');
    const decayCycleBtns = Array.from(rootEl.querySelectorAll('[data-calc-decay-cycles]'));

    // Блок результату
    const statusBadgeEl = rootEl.querySelector('[data-calc-status-badge]');
    const discountBadgeEl = rootEl.querySelector('[data-calc-discount-badge]');
    const totalEl = rootEl.querySelector('[data-calc-total]');
    const avgEstimateEl = rootEl.querySelector('[data-calc-avg-estimate]');
    const avgDiscountTextEl = rootEl.querySelector('[data-calc-avg-discount-text]');
    const savingsBarEl = rootEl.querySelector('[data-calc-savings-bar]');
    const fullEl = rootEl.querySelector('[data-calc-full]');
    const savingsEl = rootEl.querySelector('[data-calc-savings]');
    const histLowEl = rootEl.querySelector('[data-calc-hist-low]');
    const fxLabelPctEl = rootEl.querySelector('[data-calc-fx-label-pct]');
    const fxAmountEl = rootEl.querySelector('[data-calc-fx-amount]');
    const summaryBannerEl = rootEl.querySelector('[data-calc-summary-banner]');
    const copyBtn = rootEl.querySelector('[data-calc-copy]');
    const copyLabelEl = rootEl.querySelector('[data-calc-copy-label]');

    if (!searchInput || !gamesListEl || !tierSelect || !fxInput || !totalEl) return;

    const state = {
      selectedGames: [],
      dismissedWishlistIds: new Set(),
      openDrawerIds: new Set(),
      decayCycles: 1,
      currentSuggestions: [],
      activeSuggestionIdx: -1,
      pendingCustomTitle: '',
      lastForecast: null,
      isCopyLocked: false,
      copySessionId: 0,
      feedbackTimer: null
    };

    if (dbCountEl) {
      dbCountEl.textContent = 'У базі Steam: ' + pluralizeItems(RAW_DB.length) + ' (ігри, видання, DLC, бандли)';
    }

    // ========================================================================
    // Допоміжні функції
    // ========================================================================

    function showSearchFeedback(message, tone) {
      if (!searchFeedbackEl) return;
      if (state.feedbackTimer) {
        window.clearTimeout(state.feedbackTimer);
        state.feedbackTimer = null;
      }
      if (!message) {
        searchFeedbackEl.classList.add('hidden');
        searchFeedbackEl.textContent = '';
        return;
      }

      searchFeedbackEl.textContent = message;
      searchFeedbackEl.className = 'text-xs font-medium px-3 py-2 rounded-lg border';
      if (tone === 'error') {
        searchFeedbackEl.classList.add('bg-red-500/10', 'border-red-500/35', 'text-red-600', 'dark:text-red-300');
      } else if (tone === 'warning') {
        searchFeedbackEl.classList.add('bg-amber-500/10', 'border-amber-500/35', 'text-amber-700', 'dark:text-amber-200');
      } else {
        searchFeedbackEl.classList.add('bg-brand/10', 'border-brand/30', 'text-brand');
      }

      state.feedbackTimer = window.setTimeout(function () {
        searchFeedbackEl.classList.add('hidden');
        state.feedbackTimer = null;
      }, 4200);
    }

    function hasItemInList(itemId, title) {
      const norm = normalizeText(title);
      return state.selectedGames.some(function (g) {
        return g.id === itemId || (norm && normalizeText(g.title) === norm);
      });
    }

    function hideCustomRow() {
      if (!customRowEl) return;
      state.pendingCustomTitle = '';
      customRowEl.classList.add('hidden');
      setInlineError(customErrorEl, '');
      setFieldVisualState(customPriceInput, 'neutral');
    }

    function openCustomRow(title) {
      if (!customRowEl) return;
      const clean = String(title || '').trim().slice(0, 80);
      if (clean.length < 2) {
        showSearchFeedback('Введіть хоча б 2 символи назви гри.', 'warning');
        return;
      }
      state.pendingCustomTitle = clean;
      if (customTitleEl) {
        customTitleEl.textContent = '«' + clean + '»';
      }
      setInlineError(customErrorEl, '');
      setFieldVisualState(customPriceInput, 'neutral');
      customRowEl.classList.remove('hidden');
      closeSuggestions();
      if (customPriceInput) {
        customPriceInput.focus();
        customPriceInput.select();
      }
    }

    function closeSuggestions() {
      if (!suggestionsEl) return;
      suggestionsEl.classList.add('hidden');
      suggestionsEl.textContent = '';
      state.currentSuggestions = [];
      state.activeSuggestionIdx = -1;
      searchInput.setAttribute('aria-expanded', 'false');
      searchInput.removeAttribute('aria-activedescendant');
    }

    function getCurrentOptions() {
      const fxCheck = validateFxRate(fxInput.value);
      return {
        saleTier: SALE_TIERS[tierSelect.value] ? tierSelect.value : 'summer',
        fxValid: fxCheck.valid,
        fxRatePct: fxCheck.valid ? fxCheck.value : 0,
        fxMessage: fxCheck.message,
        applyPriceDecay: Boolean(decayCheckbox && decayCheckbox.checked),
        decayCycles: state.decayCycles
      };
    }

    function updateActiveSuggestionHighlight() {
      if (!suggestionsEl) return;
      const rows = suggestionsEl.querySelectorAll('[role="option"]');
      rows.forEach(function (row, idx) {
        const active = idx === state.activeSuggestionIdx;
        row.setAttribute('aria-selected', active ? 'true' : 'false');
        row.classList.toggle('lr-calc-suggestion-active', active);
        if (active) {
          searchInput.setAttribute('aria-activedescendant', row.id);
          row.scrollIntoView({ block: 'nearest' });
        }
      });
      if (state.activeSuggestionIdx < 0) {
        searchInput.removeAttribute('aria-activedescendant');
      }
    }

    function renderSuggestions(query) {
      if (!suggestionsEl) return;
      const trimmed = String(query || '').trim();
      const matches = searchCatalog(trimmed, LIMITS.SUGGESTIONS_LIMIT);
      const opts = getCurrentOptions();

      suggestionsEl.textContent = '';
      state.currentSuggestions = [];
      state.activeSuggestionIdx = -1;

      matches.forEach(function (dbItem, idx) {
        const alreadyAdded = hasItemInList(dbItem.id, dbItem.title);
        const calcPreview = calculateItemRange(dbItem, opts);

        const li = document.createElement('li');
        li.id = 'calc-sugg-' + idx;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.className = 'flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[52px] cursor-pointer hover:bg-brand/10 transition-colors';

        const leftWrap = document.createElement('div');
        leftWrap.className = 'min-w-0 flex-1';

        const titleLine = document.createElement('div');
        titleLine.className = 'flex flex-wrap items-center gap-1.5';

        const titleSpan = document.createElement('span');
        titleSpan.className = 'text-xs sm:text-sm font-semibold text-ink truncate';
        titleSpan.textContent = dbItem.title;
        titleLine.appendChild(titleSpan);

        if (dbItem.kind && dbItem.kind !== 'game' && KIND_META[dbItem.kind]) {
          const kindPill = document.createElement('span');
          kindPill.className = 'px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 ' + KIND_META[dbItem.kind].pillClass;
          kindPill.textContent = KIND_META[dbItem.kind].label;
          titleLine.appendChild(kindPill);
        }

        if (alreadyAdded) {
          const addedBadge = document.createElement('span');
          addedBadge.className = 'px-1.5 py-0.5 rounded bg-brand/15 border border-brand/30 text-[10px] font-bold text-brand shrink-0';
          addedBadge.textContent = 'У списку';
          titleLine.appendChild(addedBadge);
        }

        const metaLine = document.createElement('div');
        metaLine.className = 'flex flex-wrap items-center gap-1.5 text-[11px] text-muted mt-0.5';

        const genreText = document.createElement('span');
        genreText.className = 'truncate';
        genreText.textContent = dbItem.genre;
        metaLine.appendChild(genreText);

        if (calcPreview.hasDecayFlag) {
          const decayPill = document.createElement('span');
          decayPill.className = 'text-[10px] font-semibold text-brand';
          decayPill.textContent = '• ↓ -' + calcPreview.decayStepPct + '%/цикл';
          metaLine.appendChild(decayPill);
        }

        leftWrap.appendChild(titleLine);
        leftWrap.appendChild(metaLine);

        const rightWrap = document.createElement('div');
        rightWrap.className = 'text-right shrink-0 tabular-nums';

        const rangeSpan = document.createElement('div');
        rangeSpan.className = 'text-xs sm:text-sm font-bold text-brand';
        rangeSpan.textContent = formatUAHRange(calcPreview.saleMin, calcPreview.saleMax);

        const baseSpan = document.createElement('div');
        baseSpan.className = 'text-[11px] text-muted line-through';
        baseSpan.textContent = formatUAH(dbItem.basePrice);

        rightWrap.appendChild(rangeSpan);
        rightWrap.appendChild(baseSpan);

        li.appendChild(leftWrap);
        li.appendChild(rightWrap);

        li.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
        });
        li.addEventListener('click', function () {
          addItemFromDb(dbItem);
        });

        suggestionsEl.appendChild(li);
        state.currentSuggestions.push({ type: 'db', item: dbItem });
      });

      if (trimmed.length >= 2 && !findExactDbMatch(trimmed)) {
        const customIdx = state.currentSuggestions.length;
        const customLi = document.createElement('li');
        customLi.id = 'calc-sugg-' + customIdx;
        customLi.setAttribute('role', 'option');
        customLi.setAttribute('aria-selected', 'false');
        customLi.className = 'flex items-center justify-between gap-3 px-3.5 py-3 min-h-[50px] cursor-pointer bg-surface-dark/90 hover:bg-sky-500/15 transition-colors';

        const textSpan = document.createElement('span');
        textSpan.className = 'text-xs font-semibold text-brand';
        textSpan.textContent = 'Додати «' + trimmed.slice(0, 50) + '» вручну з власною ціною';

        const plusSpan = document.createElement('span');
        plusSpan.className = 'text-xs font-bold text-ink px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 shrink-0';
        plusSpan.textContent = '+ Вручну';

        customLi.appendChild(textSpan);
        customLi.appendChild(plusSpan);

        customLi.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
        });
        customLi.addEventListener('click', function () {
          openCustomRow(trimmed);
        });

        suggestionsEl.appendChild(customLi);
        state.currentSuggestions.push({ type: 'custom', title: trimmed });
      }

      if (state.currentSuggestions.length > 0) {
        suggestionsEl.classList.remove('hidden');
        searchInput.setAttribute('aria-expanded', 'true');
      } else {
        closeSuggestions();
      }
    }

    // ========================================================================
    // Операції зі списком (додавання, видалення, зміна видання, DLC, Wishlist)
    // ========================================================================

    function addItemRecord(record, feedbackMsg, keepSearchOpen) {
      if (state.selectedGames.length >= LIMITS.MAX_GAMES) {
        showSearchFeedback('Досягнуто ліміт ' + LIMITS.MAX_GAMES + ' позицій у списку. Видаліть зайві.', 'error');
        return false;
      }
      if (hasItemInList(record.id, record.title)) {
        showSearchFeedback('«' + record.title + '» вже є у списку.', 'warning');
        return false;
      }

      state.selectedGames.push(record);
      if (!keepSearchOpen) {
        hideCustomRow();
        closeSuggestions();
        searchInput.value = '';
      }
      if (feedbackMsg) {
        showSearchFeedback(feedbackMsg, 'success');
      }
      recalculateAndRender();
      return true;
    }

    function addItemFromDb(dbEntry, keepSearchOpen) {
      addItemRecord(
        cloneDbItem(dbEntry, false),
        'Додано «' + dbEntry.title + '» до списку.',
        keepSearchOpen
      );
    }

    function removeItemById(itemId) {
      const idx = state.selectedGames.findIndex(function (g) {
        return g.id === itemId;
      });
      if (idx === -1) return;
      const removed = state.selectedGames[idx];
      if (removed.fromWishlist) {
        state.dismissedWishlistIds.add(removed.id);
        if (removed.parentId) state.dismissedWishlistIds.add(removed.parentId);
      }
      state.openDrawerIds.delete(itemId);
      state.selectedGames.splice(idx, 1);
      showSearchFeedback('Видалено «' + removed.title + '» зі списку.', 'warning');
      recalculateAndRender();
    }

    function switchItemEdition(currentId, newEditionId) {
      if (currentId === newEditionId) return;
      const idx = state.selectedGames.findIndex(function (g) {
        return g.id === currentId;
      });
      const targetDb = DB_BY_ID.get(newEditionId);
      if (idx === -1 || !targetDb) return;

      if (hasItemInList(targetDb.id, targetDb.title)) {
        showSearchFeedback('Видання «' + targetDb.title + '» вже додано окремо у списку.', 'warning');
        recalculateAndRender();
        return;
      }

      const prev = state.selectedGames[idx];
      const replacement = cloneDbItem(targetDb, prev.fromWishlist);
      state.selectedGames[idx] = replacement;

      if (state.openDrawerIds.has(currentId)) {
        state.openDrawerIds.delete(currentId);
        state.openDrawerIds.add(replacement.id);
      }

      showSearchFeedback('Змінено видання на «' + replacement.title + '».', 'success');
      recalculateAndRender();
    }

    function toggleDlcFromDrawer(dlcId) {
      const existing = state.selectedGames.find(function (g) {
        return g.id === dlcId;
      });
      if (existing) {
        removeItemById(dlcId);
        return;
      }
      const dbDlc = DB_BY_ID.get(dlcId);
      if (!dbDlc) return;
      addItemFromDb(dbDlc, true);
    }

    function clearAllGames() {
      if (state.selectedGames.length === 0) return;
      state.selectedGames.forEach(function (g) {
        if (g.fromWishlist) {
          state.dismissedWishlistIds.add(g.id);
          if (g.parentId) state.dismissedWishlistIds.add(g.parentId);
        }
      });
      state.selectedGames = [];
      state.openDrawerIds.clear();
      hideCustomRow();
      showSearchFeedback('Список очищено.', 'warning');
      recalculateAndRender();
    }

    function updateWishlistStatusUI() {
      const api = getLootRadarApi();
      const loggedIn = Boolean(api && api.auth.isLoggedIn());
      const user = loggedIn ? api.auth.getUser() : null;

      if (wishlistStatusEl) {
        wishlistStatusEl.textContent = '';
        const dot = document.createElement('span');
        dot.className = loggedIn
          ? 'w-2 h-2 rounded-full bg-brand shrink-0'
          : 'w-2 h-2 rounded-full bg-slate-500 shrink-0';
        dot.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.className = 'truncate max-w-[165px]';
        label.textContent = loggedIn
          ? ('Wishlist: ' + (user && user.personaName ? user.personaName : 'Steam'))
          : 'Гостьовий режим';

        wishlistStatusEl.appendChild(dot);
        wishlistStatusEl.appendChild(label);
      }

      if (syncWishlistLabel) {
        syncWishlistLabel.textContent = loggedIn ? 'Підтягнути Wishlist' : 'Увійти для Wishlist';
      }
    }

    function syncWishlistGames(options) {
      const opts = options || {};
      const api = getLootRadarApi();
      updateWishlistStatusUI();

      if (!api || !api.auth.isLoggedIn()) {
        state.dismissedWishlistIds.clear();
        if (opts.removeWishlistOnLogout) {
          const before = state.selectedGames.length;
          state.selectedGames = state.selectedGames.filter(function (g) {
            return !g.fromWishlist;
          });
          if (state.selectedGames.length !== before) {
            recalculateAndRender();
          }
        }
        return 0;
      }

      if (opts.forceAll) {
        state.dismissedWishlistIds.clear();
      }

      const wlItems = api.wishlist.getAll();
      let addedCount = 0;

      for (let i = 0; i < wlItems.length; i++) {
        if (state.selectedGames.length >= LIMITS.MAX_GAMES) break;
        const enriched = enrichWishlistItem(wlItems[i]);
        if (!enriched) continue;

        // Перевіряємо, чи немає вже цієї гри або іншого її видання у списку
        const rootId = getRootGameId(enriched);
        const alreadyPresent = hasItemInList(enriched.id, enriched.title) || (
          rootId && state.selectedGames.some(function (g) {
            return getRootGameId(g) === rootId && (g.kind === 'game' || g.kind === 'edition');
          })
        );

        if (!state.dismissedWishlistIds.has(enriched.id) && !alreadyPresent) {
          state.selectedGames.push(enriched);
          addedCount += 1;
        }
      }

      if (addedCount > 0) {
        if (!opts.silent) {
          showSearchFeedback('Автоматично підтягнуто ' + pluralizeItems(addedCount) + ' із вашого Steam Wishlist.', 'success');
        }
        recalculateAndRender();
      } else if (opts.notifyIfAlreadySynced) {
        if (wlItems.length === 0) {
          showSearchFeedback('Ваш Steam Wishlist поки порожній — вводьте ігри вручну.', 'warning');
        } else {
          showSearchFeedback('Усі ігри з вашого Steam Wishlist вже є у списку.', 'success');
        }
      }

      return addedCount;
    }

    // ========================================================================
    // Рендеринг списку доданих позицій із випадаючим блоком «Видання та DLC»
    // ========================================================================

    function renderSelectedGamesList(forecastItems, opts, tierShortLabel) {
      if (listCountEl) {
        listCountEl.textContent = pluralizeItems(state.selectedGames.length);
      }

      if (clearBtn) {
        clearBtn.disabled = state.selectedGames.length === 0;
      }

      if (state.selectedGames.length === 0) {
        if (emptyStateEl) emptyStateEl.classList.remove('hidden');
        gamesListEl.classList.add('hidden');
        gamesListEl.textContent = '';
        return;
      }

      if (emptyStateEl) emptyStateEl.classList.add('hidden');
      gamesListEl.classList.remove('hidden');
      gamesListEl.textContent = '';

      const fragment = document.createDocumentFragment();

      forecastItems.forEach(function (calcItem) {
        const g = calcItem.item;
        const editions = getEditionsForItem(g);
        const dlcs = getDlcsForItem(g);
        const hasDrawer = editions.length > 1 || dlcs.length > 0;
        const isDrawerOpen = hasDrawer && state.openDrawerIds.has(g.id);

        const li = document.createElement('li');
        li.className = 'rounded-xl bg-surface border border-subtle hover:border-slate-500/70 p-3 space-y-2.5 transition-colors';

        // Основний рядок картки (адаптивний: 2 рядки на мобільному, 1 рядок на sm+)
        const mainRow = document.createElement('div');
        mainRow.className = 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3';

        const topRow = document.createElement('div');
        topRow.className = 'flex items-start justify-between gap-2 min-w-0 sm:flex-1';

        const infoDiv = document.createElement('div');
        infoDiv.className = 'min-w-0 flex-1';

        const titleP = document.createElement('p');
        titleP.className = 'text-sm font-bold text-ink leading-snug break-words';
        titleP.textContent = g.title;

        const metaDiv = document.createElement('div');
        metaDiv.className = 'flex flex-wrap items-center gap-1.5 mt-1';

        const genreTag = document.createElement('span');
        genreTag.className = 'text-[11px] text-muted';
        genreTag.textContent = g.genre;
        metaDiv.appendChild(genreTag);

        if (g.kind && g.kind !== 'game' && KIND_META[g.kind]) {
          const kindPill = document.createElement('span');
          kindPill.className = 'px-1.5 py-0.5 rounded border text-[10px] font-bold ' + KIND_META[g.kind].pillClass;
          kindPill.textContent = KIND_META[g.kind].label;
          metaDiv.appendChild(kindPill);
        }

        if (g.fromWishlist) {
          const wlPill = document.createElement('span');
          wlPill.className = 'px-1.5 py-0.5 rounded bg-brand/15 border border-brand/30 text-[10px] font-bold text-brand';
          wlPill.textContent = 'Wishlist';
          metaDiv.appendChild(wlPill);
        } else if (g.isCustom) {
          const customPill = document.createElement('span');
          customPill.className = 'px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-[10px] font-bold text-brand';
          customPill.textContent = 'Власна';
          metaDiv.appendChild(customPill);
        }

        if (calcItem.hist5y && calcItem.hist5y.hasRealHistory) {
          const hlPill = document.createElement('span');
          hlPill.className = 'px-1.5 py-0.5 rounded bg-brand/10 border border-brand/25 text-[10px] font-bold text-brand tabular-nums';
          hlPill.textContent = '5р. мін: ' + formatUAH(calcItem.hist5y.minPrice5y);
          hlPill.title = 'Історичний мінімум за 5 років (' + calcItem.hist5y.pointsCount + ' точок' + (calcItem.hist5y.minDate5y ? ', ' + calcItem.hist5y.minDate5y : '') + ')';
          metaDiv.appendChild(hlPill);
        }

        // Індикатор прапорця падіння ціни на наступних розпродажах
        if (calcItem.hasDecayFlag) {
          const decayPill = document.createElement('span');
          decayPill.className = calcItem.decayApplied
            ? 'px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[10px] font-bold text-brand'
            : 'px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-400/30 text-[10px] font-semibold text-brand';
          decayPill.textContent = calcItem.decayApplied
            ? ('↓ -' + calcItem.decayStepPct + '% ×' + opts.decayCycles)
            : ('↓ -' + calcItem.decayStepPct + '%/цикл');
          decayPill.title = 'Ціна цієї позиції зазвичай знижується на ~' + calcItem.decayStepPct + '% на кожному наступному такому ж розпродажі';
          metaDiv.appendChild(decayPill);
        } else if (opts.applyPriceDecay) {
          const flatPill = document.createElement('span');
          flatPill.className = 'px-1.5 py-0.5 rounded bg-surface-dark border border-subtle text-[10px] font-medium text-muted';
          flatPill.textContent = 'ціна стабільна';
          flatPill.title = 'У цієї позиції немає прапорця падіння ціни — прогноз майбутнього зниження не застосовується';
          metaDiv.appendChild(flatPill);
        }

        infoDiv.appendChild(titleP);
        infoDiv.appendChild(metaDiv);

        // Кнопка видалення (< sm)
        const removeBtnMobile = document.createElement('button');
        removeBtnMobile.type = 'button';
        removeBtnMobile.setAttribute('data-calc-remove-id', g.id);
        removeBtnMobile.setAttribute('aria-label', 'Видалити ' + g.title + ' зі списку');
        removeBtnMobile.title = 'Видалити зі списку';
        removeBtnMobile.className = 'sm:hidden min-w-[44px] min-h-[44px] rounded-xl bg-surface-dark hover:bg-red-500/15 border border-subtle hover:border-red-500/45 text-muted hover:text-red-600 dark:text-red-300 inline-flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';
        removeBtnMobile.appendChild(createCloseIconSvg());

        topRow.appendChild(infoDiv);
        topRow.appendChild(removeBtnMobile);

        // Ціна та кнопка видалення (sm+)
        const rightGroup = document.createElement('div');
        rightGroup.className = 'flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t border-subtle/60 sm:border-t-0 shrink-0';

        const priceBox = document.createElement('div');
        priceBox.className = 'flex sm:flex-col items-baseline sm:items-end justify-between gap-1.5 sm:gap-0.5 w-full sm:w-auto tabular-nums';

        const saleRangeEl = document.createElement('div');
        saleRangeEl.className = 'text-xs sm:text-sm font-extrabold text-brand whitespace-nowrap order-2 sm:order-1';
        saleRangeEl.textContent = formatUAHRange(calcItem.saleMin, calcItem.saleMax);
        saleRangeEl.title = tierShortLabel + ': діапазон очікуваної ціни';

        const baseMetaEl = document.createElement('div');
        baseMetaEl.className = 'text-[11px] text-muted whitespace-nowrap order-1 sm:order-2';

        const strikeSpan = document.createElement('span');
        strikeSpan.className = 'line-through mr-1';
        strikeSpan.textContent = formatUAH(calcItem.fullPrice);

        const discSpan = document.createElement('span');
        discSpan.className = 'text-muted font-semibold';
        discSpan.textContent = formatDiscountRange(calcItem.discMinPct, calcItem.discMaxPct);

        baseMetaEl.appendChild(strikeSpan);
        baseMetaEl.appendChild(discSpan);

        priceBox.appendChild(saleRangeEl);
        priceBox.appendChild(baseMetaEl);

        const removeBtnDesktop = document.createElement('button');
        removeBtnDesktop.type = 'button';
        removeBtnDesktop.setAttribute('data-calc-remove-id', g.id);
        removeBtnDesktop.setAttribute('aria-label', 'Видалити ' + g.title + ' зі списку');
        removeBtnDesktop.title = 'Видалити зі списку';
        removeBtnDesktop.className = 'hidden sm:inline-flex min-w-[44px] min-h-[44px] rounded-xl bg-surface-dark hover:bg-red-500/15 border border-subtle hover:border-red-500/45 text-muted hover:text-red-600 dark:text-red-300 items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';
        removeBtnDesktop.appendChild(createCloseIconSvg());

        rightGroup.appendChild(priceBox);
        rightGroup.appendChild(removeBtnDesktop);

        mainRow.appendChild(topRow);
        mainRow.appendChild(rightGroup);
        li.appendChild(mainRow);

        // Вбудований випадаючий перемикач видання та список усіх DLC цієї гри
        if (hasDrawer) {
          const addedDlcCount = dlcs.filter(function (d) {
            return hasItemInList(d.id, d.title);
          }).length;

          const drawerWrap = document.createElement('div');
          drawerWrap.className = 'pt-2 border-t border-subtle/60';

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.setAttribute('data-calc-drawer-toggle', g.id);
          toggleBtn.setAttribute('aria-expanded', isDrawerOpen ? 'true' : 'false');
          toggleBtn.className = 'w-full min-h-[38px] px-2.5 py-1.5 rounded-lg bg-surface-dark/90 hover:bg-surface-hover border border-subtle/80 text-xs font-semibold text-muted hover:text-ink flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';

          const btnLeft = document.createElement('span');
          btnLeft.className = 'flex flex-wrap items-center gap-1.5 text-left';

          const labelParts = [];
          if (editions.length > 1) labelParts.push('Видання (' + editions.length + ')');
          if (dlcs.length > 0) labelParts.push('DLC (' + dlcs.length + ')');
          const mainLabel = document.createElement('span');
          mainLabel.textContent = labelParts.join(' та ');
          btnLeft.appendChild(mainLabel);

          if (addedDlcCount > 0) {
            const addedPill = document.createElement('span');
            addedPill.className = 'px-1.5 py-0.5 rounded bg-brand/15 border border-brand/30 text-[10px] font-bold text-brand';
            addedPill.textContent = 'обрано DLC: ' + addedDlcCount;
            btnLeft.appendChild(addedPill);
          }

          toggleBtn.appendChild(btnLeft);
          toggleBtn.appendChild(createChevronIconSvg(isDrawerOpen));
          drawerWrap.appendChild(toggleBtn);

          if (isDrawerOpen) {
            const panel = document.createElement('div');
            panel.className = 'mt-2 p-2.5 rounded-xl bg-surface-dark border border-subtle space-y-3';

            // 1. Вибір видання гри (<select>)
            if (editions.length > 1) {
              const edWrap = document.createElement('div');
              edWrap.className = 'space-y-1.5';

              const edLabel = document.createElement('label');
              const edSelectId = 'calc-ed-' + g.id;
              edLabel.setAttribute('for', edSelectId);
              edLabel.className = 'block text-[11px] font-semibold text-muted';
              edLabel.textContent = 'Видання гри:';

              const edSelect = document.createElement('select');
              edSelect.id = edSelectId;
              edSelect.setAttribute('data-calc-edition-select', g.id);
              edSelect.className = 'w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-surface text-ink text-xs font-semibold border border-subtle focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/35 cursor-pointer';

              editions.forEach(function (ed) {
                const edCalc = calculateItemRange(ed, opts);
                const opt = document.createElement('option');
                opt.value = ed.id;
                opt.selected = ed.id === g.id;
                opt.textContent = (ed.editionLabel || ed.title) + ' — ' + formatUAHRange(edCalc.saleMin, edCalc.saleMax) + ' (база ' + formatUAH(ed.basePrice) + ')';
                edSelect.appendChild(opt);
              });

              edWrap.appendChild(edLabel);
              edWrap.appendChild(edSelect);
              panel.appendChild(edWrap);
            }

            // 2. Прокручуваний список усіх DLC цієї гри
            if (dlcs.length > 0) {
              const dlcWrap = document.createElement('div');
              dlcWrap.className = 'space-y-1.5';

              const dlcHeader = document.createElement('div');
              dlcHeader.className = 'flex items-center justify-between gap-2 text-[11px]';

              const dlcTitle = document.createElement('span');
              dlcTitle.className = 'font-semibold text-muted';
              dlcTitle.textContent = 'Доповнення (DLC) — ' + dlcs.length + ' шт.:';

              const dlcNote = document.createElement('span');
              dlcNote.className = 'text-muted';
              dlcNote.textContent = 'додаються окремо';

              dlcHeader.appendChild(dlcTitle);
              dlcHeader.appendChild(dlcNote);
              dlcWrap.appendChild(dlcHeader);

              const dlcList = document.createElement('div');
              dlcList.className = 'max-h-48 overflow-y-auto space-y-1.5 pr-1 lr-calc-scroll';

              dlcs.forEach(function (dlc) {
                const dlcCalc = calculateItemRange(dlc, opts);
                const isAdded = hasItemInList(dlc.id, dlc.title);

                const row = document.createElement('div');
                row.className = 'flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-surface border border-subtle/80';

                const dLeft = document.createElement('div');
                dLeft.className = 'min-w-0 flex-1';

                const dName = document.createElement('div');
                dName.className = 'text-xs font-semibold text-ink leading-snug break-words';
                dName.textContent = dlc.title;

                const dPrice = document.createElement('div');
                dPrice.className = 'text-[11px] text-brand font-bold tabular-nums mt-0.5';
                dPrice.textContent = formatUAHRange(dlcCalc.saleMin, dlcCalc.saleMax) +
                  (dlcCalc.hasDecayFlag ? (' • ↓ -' + dlcCalc.decayStepPct + '%/цикл') : '');

                dLeft.appendChild(dName);
                dLeft.appendChild(dPrice);

                const dBtn = document.createElement('button');
                dBtn.type = 'button';
                dBtn.setAttribute('data-calc-dlc-toggle', dlc.id);
                dBtn.className = isAdded
                  ? 'min-h-[36px] px-2.5 py-1 rounded-lg bg-brand/15 border border-brand/40 text-brand hover:bg-red-500/15 hover:border-red-400/40 hover:text-red-600 dark:text-red-300 text-[11px] font-bold shrink-0 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400'
                  : 'min-h-[36px] px-2.5 py-1 rounded-lg bg-surface-dark hover:bg-brand/15 border border-subtle hover:border-brand/50 text-ink hover:text-ink text-[11px] font-bold shrink-0 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';
                dBtn.textContent = isAdded ? '✓ У списку' : '+ Додати';

                row.appendChild(dLeft);
                row.appendChild(dBtn);
                dlcList.appendChild(row);
              });

              dlcWrap.appendChild(dlcList);
              panel.appendChild(dlcWrap);
            }

            drawerWrap.appendChild(panel);
          }

          li.appendChild(drawerWrap);
        }

        fragment.appendChild(li);
      });

      gamesListEl.appendChild(fragment);
    }

    // ========================================================================
    // Рендеринг FX-чіпів, прапорця падіння ціни, розрахунку та прогнозу
    // ========================================================================

    function syncFxChipsUI(fxRatePct, isValid) {
      fxChips.forEach(function (chip) {
        const chipVal = parseFloat(chip.dataset.calcFxChip);
        const active = isValid && Math.abs(chipVal - fxRatePct) < 0.001;
        chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) {
          chip.classList.add('border-brand', 'bg-brand/15', 'text-ink');
          chip.classList.remove('border-subtle', 'bg-surface', 'text-muted');
        } else {
          chip.classList.remove('border-brand', 'bg-brand/15', 'text-ink');
          chip.classList.add('border-subtle', 'bg-surface', 'text-muted');
        }
      });
    }

    function syncDecayCycleBtnsUI() {
      decayCycleBtns.forEach(function (btn) {
        const val = parseInt(btn.dataset.calcDecayCycles, 10);
        const active = val === state.decayCycles;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) {
          btn.classList.add('border-brand', 'bg-brand/15', 'text-ink');
          btn.classList.remove('border-subtle', 'bg-surface', 'text-muted');
        } else {
          btn.classList.remove('border-brand', 'bg-brand/15', 'text-ink');
          btn.classList.add('border-subtle', 'bg-surface', 'text-muted');
        }
      });
    }

    function setStatusBadge(text, mode) {
      if (!statusBadgeEl) return;
      statusBadgeEl.textContent = text;
      statusBadgeEl.className = 'inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-bold';
      if (mode === 'ok') {
        statusBadgeEl.classList.add('bg-brand/15', 'border-brand/30', 'text-brand');
      } else if (mode === 'error') {
        statusBadgeEl.classList.add('bg-red-500/15', 'border-red-500/35', 'text-red-600', 'dark:text-red-300');
      } else {
        statusBadgeEl.classList.add('bg-surface-dark', 'border-subtle', 'text-muted');
      }
    }

    function renderEmptyOrErrorOutput(mode, bannerText) {
      state.lastForecast = null;
      totalEl.textContent = '—';
      if (discountBadgeEl) {
        discountBadgeEl.textContent = mode === 'error' ? 'Помилка' : '—';
        discountBadgeEl.className = mode === 'error'
          ? 'px-2 py-0.5 rounded-md bg-red-500/20 text-red-600 dark:text-red-300 text-xs font-extrabold tabular-nums'
          : 'px-2 py-0.5 rounded-md bg-surface-dark text-muted text-xs font-extrabold tabular-nums';
      }
      if (avgEstimateEl) {
        avgEstimateEl.textContent = mode === 'error'
          ? 'Виправте некоректне значення поправки на обмін валют'
          : 'Додайте хоча б одну гру ліворуч для побудови прогнозу';
        avgEstimateEl.className = mode === 'error'
          ? 'text-xs text-red-600 dark:text-red-300 font-medium mt-1.5 tabular-nums'
          : 'text-xs text-muted font-medium mt-1.5 tabular-nums';
      }
      if (avgDiscountTextEl) avgDiscountTextEl.textContent = '0%';
      if (savingsBarEl) savingsBarEl.style.width = '0%';
      if (fullEl) fullEl.textContent = '—';
      if (savingsEl) savingsEl.textContent = '—';
      if (histLowEl) histLowEl.textContent = '—';
      if (fxAmountEl) {
        fxAmountEl.textContent = mode === 'error' ? '—' : '0 ₴';
        fxAmountEl.className = 'font-semibold text-muted whitespace-nowrap shrink-0';
      }

      if (summaryBannerEl) {
        summaryBannerEl.textContent = bannerText;
        summaryBannerEl.className = mode === 'error'
          ? 'p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-600 dark:text-red-200 leading-relaxed'
          : 'p-3.5 rounded-xl bg-surface-dark border border-subtle text-xs text-muted leading-relaxed';
      }

      setStatusBadge(mode === 'error' ? 'Помилка параметра' : 'Очікує вибір ігор', mode === 'error' ? 'error' : 'idle');

      if (copyBtn) copyBtn.disabled = true;
    }

    function recalculateAndRender() {
      state.copySessionId += 1;
      state.isCopyLocked = false;
      if (copyLabelEl) {
        copyLabelEl.textContent = 'Скопіювати прогноз бюджету';
      }

      const opts = getCurrentOptions();

      // Показ/приховування вибору кількості циклів падіння ціни
      if (decayCyclesRow) {
        decayCyclesRow.classList.toggle('hidden', !opts.applyPriceDecay);
        decayCyclesRow.classList.toggle('flex', Boolean(opts.applyPriceDecay));
      }
      syncDecayCycleBtnsUI();

      // Перевірка та індикація FX
      if (!opts.fxValid) {
        setFieldVisualState(fxInput, 'error');
        setInlineError(fxErrorEl, opts.fxMessage);
        syncFxChipsUI(NaN, false);
        if (fxBadgeEl) fxBadgeEl.textContent = 'Помилка';
        if (fxLabelPctEl) fxLabelPctEl.textContent = '—';
      } else {
        setFieldVisualState(fxInput, opts.fxRatePct > 0 ? 'success' : 'neutral');
        setInlineError(fxErrorEl, '');
        syncFxChipsUI(opts.fxRatePct, true);
        if (fxBadgeEl) fxBadgeEl.textContent = opts.fxRatePct > 0 ? ('+' + formatPercent(opts.fxRatePct)) : '0%';
        if (fxLabelPctEl) fxLabelPctEl.textContent = formatPercent(opts.fxRatePct);
      }

      const forecast = calculatePortfolioForecast(state.selectedGames, {
        saleTier: opts.saleTier,
        fxRatePct: opts.fxValid ? opts.fxRatePct : 0,
        applyPriceDecay: opts.applyPriceDecay,
        decayCycles: opts.decayCycles
      });

      renderSelectedGamesList(forecast.items, opts, forecast.tierShortLabel);

      // Підказка на чекбоксі тренду падіння ціни
      if (decayHintEl) {
        if (state.selectedGames.length === 0) {
          decayHintEl.textContent = 'лише для ігор із трендом';
        } else if (forecast.decayingCount > 0) {
          decayHintEl.textContent = 'тренд у ' + forecast.decayingCount + ' з ' + forecast.count;
        } else {
          decayHintEl.textContent = 'у списку немає ігор із трендом';
        }
      }

      if (!opts.fxValid) {
        renderEmptyOrErrorOutput('error', opts.fxMessage);
        return;
      }

      if (state.selectedGames.length === 0) {
        renderEmptyOrErrorOutput(
          'empty',
          'Додайте ігри, видання, DLC або Steam-бандли з бази (чи підтягніть Wishlist), щоб отримати прогноз на обраний розпродаж.'
        );
        return;
      }

      state.lastForecast = forecast;

      totalEl.textContent = formatUAHRange(forecast.finalMin, forecast.finalMax);

      if (discountBadgeEl) {
        discountBadgeEl.textContent = formatDiscountRange(forecast.netDiscMin, forecast.netDiscMax);
        discountBadgeEl.className = 'px-2 py-0.5 rounded-md bg-brand text-onbrand text-xs font-extrabold tabular-nums';
      }

      if (avgEstimateEl) {
        let avgText = 'Середній орієнтир: ' + formatUAH(forecast.avgFinal);
        if (forecast.applyPriceDecay) {
          avgText += forecast.decayAppliedCount > 0
            ? (' • прогноз +' + forecast.decayCycles + (forecast.decayCycles === 1 ? ' цикл' : ' цикли'))
            : ' • ціни стабільні';
        }
        avgEstimateEl.textContent = avgText;
        avgEstimateEl.className = 'text-xs text-brand font-semibold mt-1.5 tabular-nums';
      }

      if (avgDiscountTextEl) {
        avgDiscountTextEl.textContent = 'у середньому -' + forecast.avgDiscPct + '%';
      }

      if (savingsBarEl) {
        const barPct = Math.max(4, Math.min(100, forecast.avgDiscPct));
        savingsBarEl.style.width = barPct + '%';
      }

      if (fullEl) fullEl.textContent = formatUAH(forecast.fullTotal);
      if (savingsEl) savingsEl.textContent = formatUAHRange(forecast.savingsMin, forecast.savingsMax);
      if (histLowEl) histLowEl.textContent = formatUAH(forecast.histLowFinal);

      if (fxAmountEl) {
        if (forecast.fxRatePct > 0) {
          fxAmountEl.textContent = '+' + formatUAHRange(forecast.fxMin, forecast.fxMax);
          fxAmountEl.className = 'font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap shrink-0';
        } else {
          fxAmountEl.textContent = '0 ₴';
          fxAmountEl.className = 'font-semibold text-muted whitespace-nowrap shrink-0';
        }
      }

      if (summaryBannerEl) {
        const parts = [
          'Прогноз на «' + forecast.tierShortLabel + '» для ' + pluralizeItems(forecast.count) + ':',
          'діапазон ' + formatUAHRange(forecast.finalMin, forecast.finalMax),
          '(у середньому ' + formatUAH(forecast.avgFinal) + ').',
          'Очікувана економія: ' + formatUAHRange(forecast.savingsMin, forecast.savingsMax) + '.'
        ];

        if (forecast.applyPriceDecay) {
          if (forecast.decayAppliedCount > 0) {
            const stableCount = forecast.count - forecast.decayAppliedCount;
            parts.push(
              'Тренд падіння (+' + forecast.decayCycles + (forecast.decayCycles === 1 ? ' цикл' : ' цикли') + ') застосовано для ' +
              forecast.decayAppliedCount + ' з ' + forecast.count + ' позицій' +
              (stableCount > 0 ? (' (решта ' + stableCount + ' без змін).') : '.')
            );
          } else {
            parts.push('Жодна з обраних позицій не має прапорця падіння ціни — прогноз залишено без зниження.');
          }
        }

        if (forecast.totalHistoryPoints > 0) {
          parts.push('Розрахунок підтверджено 5-річною історією (' + forecast.totalHistoryPoints + ' точок, 5р. мінімум: ' + formatUAH(forecast.histLowFinal) + ').');
        }

        if (forecast.fxRatePct > 0) {
          parts.push('Поправка на обмін валют: +' + formatPercent(forecast.fxRatePct) + '.');
        }

        summaryBannerEl.textContent = parts.join(' ');
        summaryBannerEl.className = 'p-2.5 rounded-xl bg-brand/10 border border-brand/25 text-[11px] text-ink leading-relaxed';
      }

      setStatusBadge('Прогноз актуальний', 'ok');
      if (copyBtn) copyBtn.disabled = false;
    }

    // ========================================================================
    // Формування текстового прогнозу для копіювання
    // ========================================================================

    function buildCopyableForecastText(f) {
      const lines = [
        'LootRadar — Прогноз бюджету Steam Sale',
        'Розпродаж: ' + f.tierLabel,
        'Кількість позицій: ' + pluralizeItems(f.count),
        'Поправка на обмін валют: ' + (f.fxRatePct > 0 ? ('+' + formatPercent(f.fxRatePct)) : '0%'),
        'Прогноз падіння ціни: ' + (
          f.applyPriceDecay
            ? ('увімкнено (+' + f.decayCycles + (f.decayCycles === 1 ? ' цикл' : ' цикли') + ', застосовано до ' + f.decayAppliedCount + ' з ' + f.count + ')')
            : 'поточний цикл (без прогнозу падіння)'
        ),
        '',
        'Обрані позиції (діапазон ціни на розпродажі):'
      ];

      f.items.forEach(function (calcItem, idx) {
        const g = calcItem.item;
        const tags = [];
        if (g.kind && g.kind !== 'game' && KIND_META[g.kind]) tags.push(KIND_META[g.kind].label);
        if (g.fromWishlist) tags.push('Wishlist');
        if (calcItem.decayApplied) tags.push('тренд -' + calcItem.decayStepPct + '% ×' + f.decayCycles);
        const tagStr = tags.length > 0 ? (' [' + tags.join(', ') + ']') : '';

        lines.push(
          (idx + 1) + '. ' + g.title + tagStr + ': ' +
          formatUAHRange(calcItem.saleMin, calcItem.saleMax) +
          ' (база ' + formatUAH(calcItem.fullPrice) + ', ' + formatDiscountRange(calcItem.discMinPct, calcItem.discMaxPct) + ')'
        );
      });

      lines.push('');
      lines.push('Повна вартість без знижок: ' + formatUAH(f.fullTotal));
      if (f.totalHistoryPoints > 0) {
        lines.push('5-річний історичний мінімум (HL): ' + formatUAH(f.histLowFinal) + ' (' + f.totalHistoryPoints + ' точок)');
      }
      if (f.fxRatePct > 0) {
        lines.push('Поправка на обмін валют (+' + formatPercent(f.fxRatePct) + '): +' + formatUAHRange(f.fxMin, f.fxMax));
      }
      lines.push('Прогнозований бюджет до сплати: ' + formatUAHRange(f.finalMin, f.finalMax));
      lines.push('Середній орієнтир: ' + formatUAH(f.avgFinal));
      lines.push('Очікувана економія: ' + formatUAHRange(f.savingsMin, f.savingsMax));

      return lines.join('\n');
    }

    // ========================================================================
    // Обробники подій
    // ========================================================================

    function handleSearchSubmit() {
      const query = searchInput.value.trim();
      if (!query) {
        renderSuggestions('');
        searchInput.focus();
        return;
      }

      if (state.activeSuggestionIdx >= 0 && state.currentSuggestions[state.activeSuggestionIdx]) {
        const picked = state.currentSuggestions[state.activeSuggestionIdx];
        if (picked.type === 'db') {
          addItemFromDb(picked.item);
        } else {
          openCustomRow(picked.title);
        }
        return;
      }

      const exact = findExactDbMatch(query);
      if (exact) {
        addItemFromDb(exact);
        return;
      }

      const topMatches = searchCatalog(query, 1);
      if (topMatches.length > 0 && normalizeText(topMatches[0].title).indexOf(normalizeText(query)) === 0) {
        addItemFromDb(topMatches[0]);
        return;
      }

      openCustomRow(query);
    }

    searchInput.addEventListener('focus', function () {
      renderSuggestions(searchInput.value);
    });

    searchInput.addEventListener('input', function () {
      hideCustomRow();
      renderSuggestions(searchInput.value);
    });

    searchInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') {
        if (state.currentSuggestions.length === 0) renderSuggestions(searchInput.value);
        if (state.currentSuggestions.length > 0) {
          ev.preventDefault();
          state.activeSuggestionIdx = (state.activeSuggestionIdx + 1) % state.currentSuggestions.length;
          updateActiveSuggestionHighlight();
        }
      } else if (ev.key === 'ArrowUp') {
        if (state.currentSuggestions.length > 0) {
          ev.preventDefault();
          state.activeSuggestionIdx = state.activeSuggestionIdx <= 0
            ? state.currentSuggestions.length - 1
            : state.activeSuggestionIdx - 1;
          updateActiveSuggestionHighlight();
        }
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        handleSearchSubmit();
      } else if (ev.key === 'Escape') {
        closeSuggestions();
        hideCustomRow();
      }
    });

    if (addBtn) {
      addBtn.addEventListener('click', handleSearchSubmit);
    }

    document.addEventListener('click', function (ev) {
      if (!rootEl.contains(ev.target)) {
        closeSuggestions();
        return;
      }
      if (
        suggestionsEl &&
        !suggestionsEl.classList.contains('hidden') &&
        ev.target !== searchInput &&
        !suggestionsEl.contains(ev.target)
      ) {
        closeSuggestions();
      }
    });

    // Ручне додавання власної гри
    function confirmCustomGame() {
      const check = validateCustomPrice(customPriceInput ? customPriceInput.value : '');
      if (!check.valid) {
        setFieldVisualState(customPriceInput, 'error');
        setInlineError(customErrorEl, check.message);
        return;
      }
      const title = state.pendingCustomTitle || searchInput.value.trim();
      if (title.length < 2) {
        hideCustomRow();
        return;
      }
      const rec = buildCustomGameRecord(title, check.value, { fromWishlist: false });
      addItemRecord(rec, 'Додано власну гру «' + rec.title + '» (' + formatUAH(rec.basePrice) + ').');
    }

    if (customConfirmBtn) customConfirmBtn.addEventListener('click', confirmCustomGame);
    if (customCancelBtn) customCancelBtn.addEventListener('click', hideCustomRow);
    if (customPriceInput) {
      customPriceInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          confirmCustomGame();
        } else if (ev.key === 'Escape') {
          hideCustomRow();
        }
      });
      customPriceInput.addEventListener('input', function () {
        const check = validateCustomPrice(customPriceInput.value);
        setFieldVisualState(customPriceInput, check.valid ? 'success' : 'error');
        setInlineError(customErrorEl, check.valid ? '' : check.message);
      });
    }

    // Делегування подій у списку обраних позицій (видалення, відкриття/закриття Видання та DLC, додавання DLC)
    gamesListEl.addEventListener('click', function (ev) {
      const removeBtn = ev.target.closest('[data-calc-remove-id]');
      if (removeBtn) {
        removeItemById(removeBtn.getAttribute('data-calc-remove-id'));
        return;
      }

      const drawerBtn = ev.target.closest('[data-calc-drawer-toggle]');
      if (drawerBtn) {
        const id = drawerBtn.getAttribute('data-calc-drawer-toggle');
        if (state.openDrawerIds.has(id)) {
          state.openDrawerIds.delete(id);
        } else {
          state.openDrawerIds.add(id);
        }
        recalculateAndRender();
        return;
      }

      const dlcBtn = ev.target.closest('[data-calc-dlc-toggle]');
      if (dlcBtn) {
        toggleDlcFromDrawer(dlcBtn.getAttribute('data-calc-dlc-toggle'));
      }
    });

    gamesListEl.addEventListener('change', function (ev) {
      const edSelect = ev.target.closest('[data-calc-edition-select]');
      if (edSelect) {
        switchItemEdition(edSelect.getAttribute('data-calc-edition-select'), edSelect.value);
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', clearAllGames);
    }

    // Синхронізація Wishlist
    if (syncWishlistBtn) {
      syncWishlistBtn.addEventListener('click', function () {
        const api = getLootRadarApi();
        if (api && api.auth.isLoggedIn()) {
          syncWishlistGames({ notifyIfAlreadySynced: true, forceAll: true });
        } else if (typeof window.openSteamLoginModal === 'function') {
          window.openSteamLoginModal();
        } else {
          showSearchFeedback('Увійдіть у Steam-акаунт у шапці сайту, щоб автоматично підтягнути Wishlist.', 'warning');
        }
      });
    }

    window.addEventListener('lootradar:auth_changed', function () {
      syncWishlistGames({ removeWishlistOnLogout: true });
    });

    window.addEventListener('lootradar:wishlist_changed', function () {
      const api = getLootRadarApi();
      if (api && api.auth.isLoggedIn()) {
        syncWishlistGames({ silent: false });
      }
    });

    // Параметри правої колонки
    if (formEl) {
      formEl.addEventListener('submit', function (ev) {
        ev.preventDefault();
      });
    }

    tierSelect.addEventListener('change', function () {
      recalculateAndRender();
      if (suggestionsEl && !suggestionsEl.classList.contains('hidden')) {
        renderSuggestions(searchInput.value);
      }
    });

    fxChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        fxInput.value = chip.dataset.calcFxChip;
        recalculateAndRender();
      });
    });

    fxInput.addEventListener('input', recalculateAndRender);
    fxInput.addEventListener('blur', function () {
      const check = validateFxRate(fxInput.value);
      if (check.valid) {
        fxInput.value = String(check.value);
        recalculateAndRender();
      }
    });

    if (decayCheckbox) {
      decayCheckbox.addEventListener('change', function () {
        recalculateAndRender();
        if (suggestionsEl && !suggestionsEl.classList.contains('hidden')) {
          renderSuggestions(searchInput.value);
        }
      });
    }

    decayCycleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = parseInt(btn.dataset.calcDecayCycles, 10);
        if (val === 1 || val === 2) {
          state.decayCycles = val;
          recalculateAndRender();
        }
      });
    });

    // Копіювання прогнозу (Double-Click protection)
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (state.isCopyLocked || !state.lastForecast || copyBtn.disabled) return;

        const sessionId = state.copySessionId;
        state.isCopyLocked = true;
        copyBtn.disabled = true;

        const text = buildCopyableForecastText(state.lastForecast);
        copyTextToClipboard(text).then(function (ok) {
          if (state.copySessionId !== sessionId) return;

          if (copyLabelEl) {
            copyLabelEl.textContent = ok
              ? 'Прогноз скопійовано у буфер!'
              : 'Не вдалося скопіювати автоматично';
          }

          window.setTimeout(function () {
            if (state.copySessionId !== sessionId) return;
            state.isCopyLocked = false;
            copyBtn.disabled = !state.lastForecast;
            if (copyLabelEl) {
              copyLabelEl.textContent = 'Скопіювати прогноз бюджету';
            }
          }, 1800);
        });
      });
    }

    // Оновлення після асинхронного завантаження assets/data/games.json (Fetch API)
    window.addEventListener('lootradar:db_ready', function () {
      rebuildDbIndex();
      if (dbCountEl) {
        dbCountEl.textContent = 'У базі Steam: ' + pluralizeItems(RAW_DB.length) + ' (ігри, видання, DLC, бандли)';
      }
      syncWishlistGames({ silent: true });
      recalculateAndRender();
    });

    // Публічний SPA-міст для додавання ігор зі сторінки гри (#/game/{id}) та Wishlist (#/wishlist)
    window.LootRadarCalculator = {
      addGameById: function (id) {
        rebuildDbIndex();
        const entry = DB_BY_ID.get(id);
        if (entry) {
          addItemFromDb(entry);
          return true;
        }
        return false;
      },
      syncWishlistNow: function () {
        rebuildDbIndex();
        syncWishlistGames({ notifyIfAlreadySynced: true, forceAll: true });
      }
    };

    // Первинна ініціалізація
    updateWishlistStatusUI();
    syncWishlistGames({ silent: true });
    recalculateAndRender();
  }

  function bootstrapAllWidgets() {
    const containers = document.querySelectorAll('[data-lr-calculator]');
    containers.forEach(initCalculatorWidget);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapAllWidgets);
  } else {
    bootstrapAllWidgets();
  }
})();
