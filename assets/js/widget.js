/**
 * LootRadar — Інтерактивний віджет «Планувальник бюджету Steam Sale»
 * Самостійна робота: текстовий пошук по локальній базі 270+ ігор, автопідтягування
 * Steam Wishlist після входу в акаунт, діапазони цін за типами розпродажів,
 * власна поправка на обмін валют та копіювання прогнозу.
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
    MIN_EXTRA_DISCOUNT: 0,
    MAX_EXTRA_DISCOUNT: 15,
    MAX_TOTAL_DISCOUNT: 90,
    SUGGESTIONS_LIMIT: 8,
    WALLET_STEP_UAH: 50
  });

  const SALE_TIERS = Object.freeze({
    weekly: {
      label: 'Тижневий / тематичний розпродаж Steam',
      shortLabel: 'Тижневий розпродаж'
    },
    seasonal: {
      label: 'Великий сезонний Steam Sale (Summer / Winter)',
      shortLabel: 'Сезонний Steam Sale'
    },
    historical: {
      label: 'Історичний мінімум (Historical Low)',
      shortLabel: 'Historical Low'
    }
  });

  const FIELD_STATE_CLASSES = {
    neutral: [
      'border-subtle',
      'hover:border-slate-400',
      'focus:border-sky-400',
      'focus:ring-2',
      'focus:ring-sky-400/35'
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
      'border-green-500',
      'hover:border-green-400',
      'ring-1',
      'ring-green-500/25',
      'focus:border-sky-400',
      'focus:ring-2',
      'focus:ring-sky-400/35'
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
  // 2. Індексація локальної бази даних ігор Steam
  // ==========================================================================

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/['’`".,:;!?()\-_/\\]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const RAW_DB = Array.isArray(window.LOOTRADAR_GAMES_DB) ? window.LOOTRADAR_GAMES_DB : [];
  const DB_BY_ID = new Map();
  const DB_BY_NORM_TITLE = new Map();

  const INDEXED_DB = RAW_DB.map(function (entry) {
    const normTitle = normalizeText(entry.title);
    const normAliases = Array.isArray(entry.aliases) ? entry.aliases.map(normalizeText) : [];
    const normGenre = normalizeText(entry.genre);
    const record = {
      entry: entry,
      normTitle: normTitle,
      titleWords: normTitle.split(' '),
      normAliases: normAliases,
      normGenre: normGenre
    };
    DB_BY_ID.set(entry.id, entry);
    DB_BY_NORM_TITLE.set(normTitle, entry);
    return record;
  });

  function searchGames(rawQuery, limit) {
    const maxItems = limit || LIMITS.SUGGESTIONS_LIMIT;
    const normQuery = normalizeText(rawQuery);

    if (!normQuery) {
      return RAW_DB.slice(0, maxItems);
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
      } else if (rec.normGenre.indexOf(normQuery) !== -1) {
        score = 20;
      }

      if (score > 0) {
        scored.push({ entry: rec.entry, score: score });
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
  // 3. Чисті функції форматування, валідації та обчислення (Pure Functions)
  // ==========================================================================

  function formatUAH(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
      return '—';
    }
    const rounded = Math.round(amount);
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₴';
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
    const rounded = Math.round(val * 100) / 100;
    return rounded + '%';
  }

  function formatDiscountRange(minPct, maxPct) {
    const lo = Math.max(0, Math.round(Math.min(minPct, maxPct)));
    const hi = Math.max(lo, Math.round(Math.max(minPct, maxPct)));
    if (lo === 0 && hi === 0) return '0%';
    if (lo === hi) return '-' + lo + '%';
    return '-' + lo + '%…-' + hi + '%';
  }

  function pluralizeGames(count) {
    const abs = Math.abs(Math.floor(count));
    const mod100 = abs % 100;
    const mod10 = abs % 10;
    if (mod100 >= 11 && mod100 <= 19) return abs + ' ігор';
    if (mod10 === 1) return abs + ' гра';
    if (mod10 >= 2 && mod10 <= 4) return abs + ' гри';
    return abs + ' ігор';
  }

  function parseNumericInput(rawValue) {
    const trimmed = String(rawValue == null ? '' : rawValue).trim();
    if (!trimmed) {
      return { ok: false, reason: 'empty', value: NaN };
    }
    if (!STRICT_NUMBER_REGEX.test(trimmed)) {
      return { ok: false, reason: 'format', value: NaN };
    }
    const normalized = trimmed.replace(',', '.');
    const num = Number(normalized);
    if (!Number.isFinite(num)) {
      return { ok: false, reason: 'not_finite', value: NaN };
    }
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

    return {
      valid: true,
      value: Math.round(parsed.value * 100) / 100,
      message: ''
    };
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
    return {
      valid: true,
      value: Math.round(parsed.value),
      message: ''
    };
  }

  function buildCustomGameRecord(title, basePrice, options) {
    const opts = options || {};
    const cleanTitle = String(title || '').trim().slice(0, 80);
    const price = Math.max(LIMITS.MIN_CUSTOM_PRICE, Math.round(basePrice));
    const slug = normalizeText(cleanTitle).replace(/\s+/g, '-') || ('custom-' + Date.now());
    const id = opts.id || ('custom-' + slug);

    const weeklyMin = Math.max(20, Math.round(price * 0.70));
    const weeklyMax = Math.max(weeklyMin, Math.round(price * 0.85));
    const seasonalMin = Math.max(15, Math.round(price * 0.45));
    const seasonalMax = Math.max(seasonalMin, Math.round(price * 0.65));
    let histMin = Math.max(10, Math.round(price * 0.25));
    let histMax = Math.max(histMin, Math.round(price * 0.45));

    if (typeof opts.currentPrice === 'number' && opts.currentPrice > 0 && opts.currentPrice < price) {
      const cp = Math.round(opts.currentPrice);
      histMin = Math.max(10, Math.min(histMin, Math.round(cp * 0.85)));
      histMax = Math.max(histMin, Math.min(price, Math.round(cp * 1.05)));
    }

    return {
      id: id,
      title: cleanTitle,
      genre: opts.genre || 'Власна гра',
      basePrice: price,
      dlcAddon: Math.min(450, Math.round(price * 0.25)),
      sales: {
        weekly: [weeklyMin, weeklyMax],
        seasonal: [seasonalMin, seasonalMax],
        historical: [histMin, histMax]
      },
      fromWishlist: Boolean(opts.fromWishlist),
      isCustom: !opts.fromWishlist
    };
  }

  function cloneDbGame(dbEntry, fromWishlist) {
    return {
      id: dbEntry.id,
      title: dbEntry.title,
      genre: dbEntry.genre,
      basePrice: dbEntry.basePrice,
      dlcAddon: dbEntry.dlcAddon || 0,
      sales: {
        weekly: dbEntry.sales.weekly.slice(),
        seasonal: dbEntry.sales.seasonal.slice(),
        historical: dbEntry.sales.historical.slice()
      },
      fromWishlist: Boolean(fromWishlist),
      isCustom: false
    };
  }

  function enrichWishlistItem(wlItem) {
    if (!wlItem || !wlItem.title) return null;
    const byId = wlItem.id ? DB_BY_ID.get(wlItem.id) : null;
    const byTitle = DB_BY_NORM_TITLE.get(normalizeText(wlItem.title));
    const matched = byId || byTitle;
    if (matched) {
      return cloneDbGame(matched, true);
    }
    const basePrice = Number(wlItem.oldPrice) || Number(wlItem.currentPrice) || 699;
    return buildCustomGameRecord(wlItem.title, basePrice, {
      id: wlItem.id || undefined,
      genre: wlItem.tag || 'Steam Wishlist',
      currentPrice: Number(wlItem.currentPrice) || undefined,
      fromWishlist: true
    });
  }

  /**
   * Чистий розрахунок діапазону цін для однієї гри з урахуванням обраного розпродажу,
   * DLC-контенту та додаткового бонусу (бандли / кешбек)
   */
  function calculateGameItemRange(game, options) {
    const tierKey = SALE_TIERS[options.saleTier] ? options.saleTier : 'seasonal';
    const rawRange = (game.sales && game.sales[tierKey]) || [game.basePrice, game.basePrice];
    const rawMin = rawRange[0];
    const rawMax = rawRange[1];

    const baseFull = Math.max(1, game.basePrice);
    const dlcFull = options.includeDlc && game.dlcAddon > 0 ? game.dlcAddon : 0;
    const fullPrice = baseFull + dlcFull;

    const dlcMin = dlcFull > 0 ? Math.round(dlcFull * (rawMin / baseFull)) : 0;
    const dlcMax = dlcFull > 0 ? Math.round(dlcFull * (rawMax / baseFull)) : 0;

    const preMin = rawMin + dlcMin;
    const preMax = rawMax + dlcMax;

    const extraPct = Math.max(
      LIMITS.MIN_EXTRA_DISCOUNT,
      Math.min(LIMITS.MAX_EXTRA_DISCOUNT, Number(options.extraDiscountPct) || 0)
    );
    const extraMultiplier = 1 - extraPct / 100;

    // Fail-Safe: максимальна сумарна знижка обмежена 90% (ціна не може впасти до нуля)
    const minFloor = Math.max(1, Math.round(fullPrice * (1 - LIMITS.MAX_TOTAL_DISCOUNT / 100)));
    const saleMin = Math.max(minFloor, Math.round(preMin * extraMultiplier));
    const saleMax = Math.max(saleMin, Math.round(preMax * extraMultiplier));

    const discMinPct = Math.max(0, Math.round((1 - saleMax / fullPrice) * 100));
    const discMaxPct = Math.max(discMinPct, Math.round((1 - saleMin / fullPrice) * 100));

    return {
      game: game,
      fullPrice: fullPrice,
      dlcIncluded: dlcFull > 0,
      dlcFull: dlcFull,
      saleMin: saleMin,
      saleMax: saleMax,
      discMinPct: discMinPct,
      discMaxPct: discMaxPct
    };
  }

  /**
   * Чистий розрахунок бюджету для всього списку обраних ігор (Pure Function)
   */
  function calculatePortfolioForecast(games, options) {
    const tierKey = SALE_TIERS[options.saleTier] ? options.saleTier : 'seasonal';
    const fxRatePct = Math.max(
      LIMITS.MIN_FX_RATE,
      Math.min(LIMITS.MAX_FX_RATE, Number(options.fxRatePct) || 0)
    );

    let fullTotal = 0;
    let dlcBaseTotal = 0;
    let dlcGamesCount = 0;
    let subMin = 0;
    let subMax = 0;

    const items = games.map(function (g) {
      if (g.dlcAddon > 0) {
        dlcBaseTotal += g.dlcAddon;
        dlcGamesCount += 1;
      }
      const calc = calculateGameItemRange(g, options);
      fullTotal += calc.fullPrice;
      subMin += calc.saleMin;
      subMax += calc.saleMax;
      return calc;
    });

    const fxMin = Math.round(subMin * (fxRatePct / 100));
    const fxMax = Math.round(subMax * (fxRatePct / 100));

    const rawFinalMin = subMin + fxMin;
    const rawFinalMax = subMax + fxMax;

    const roundStep = LIMITS.WALLET_STEP_UAH;
    const finalMin = options.roundToWallet
      ? Math.ceil(rawFinalMin / roundStep) * roundStep
      : rawFinalMin;
    const finalMax = options.roundToWallet
      ? Math.ceil(rawFinalMax / roundStep) * roundStep
      : rawFinalMax;

    const avgFinal = Math.round((finalMin + finalMax) / 2);

    const savingsMin = Math.max(0, fullTotal - finalMax);
    const savingsMax = Math.max(0, fullTotal - finalMin);

    const safeFull = Math.max(1, fullTotal);
    const netDiscMin = Math.max(0, Math.round((1 - finalMax / safeFull) * 100));
    const netDiscMax = Math.max(netDiscMin, Math.round((1 - finalMin / safeFull) * 100));
    const avgDiscPct = Math.max(0, Math.min(LIMITS.MAX_TOTAL_DISCOUNT, Math.round((1 - avgFinal / safeFull) * 100)));

    return {
      tierKey: tierKey,
      tierLabel: SALE_TIERS[tierKey].label,
      tierShortLabel: SALE_TIERS[tierKey].shortLabel,
      count: items.length,
      items: items,
      fullTotal: fullTotal,
      dlcBaseTotal: dlcBaseTotal,
      dlcGamesCount: dlcGamesCount,
      subMin: subMin,
      subMax: subMax,
      fxRatePct: fxRatePct,
      fxMin: fxMin,
      fxMax: fxMax,
      finalMin: finalMin,
      finalMax: finalMax,
      avgFinal: avgFinal,
      savingsMin: savingsMin,
      savingsMax: savingsMax,
      netDiscMin: netDiscMin,
      netDiscMax: netDiscMax,
      avgDiscPct: avgDiscPct,
      includeDlc: Boolean(options.includeDlc),
      roundToWallet: Boolean(options.roundToWallet),
      extraDiscountPct: Number(options.extraDiscountPct) || 0
    };
  }

  // ==========================================================================
  // 4. Утиліти роботи з DOM та буфером обміну (XSS-Safe, без innerHTML)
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

  function createTrashIconSvg() {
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

    const line1 = document.createElementNS(svgNS, 'line');
    line1.setAttribute('x1', '5');
    line1.setAttribute('y1', '5');
    line1.setAttribute('x2', '15');
    line1.setAttribute('y2', '15');

    const line2 = document.createElementNS(svgNS, 'line');
    line2.setAttribute('x1', '15');
    line2.setAttribute('y1', '5');
    line2.setAttribute('x2', '5');
    line2.setAttribute('y2', '15');

    svg.appendChild(line1);
    svg.appendChild(line2);
    return svg;
  }

  // ==========================================================================
  // 5. Ініціалізація кожного екземпляру віджета (Multi-instance Architecture)
  // ==========================================================================

  function initCalculatorWidget(rootEl) {
    if (!rootEl || rootEl.dataset.lrCalcInitialized === 'true') return;
    rootEl.dataset.lrCalcInitialized = 'true';

    // Ліва половина: пошук, Wishlist, список доданих ігор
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

    // Права половина: параметри, FX, чекбокси, розрахунок та прогноз
    const formEl = rootEl.querySelector('[data-calc-form]');
    const tierSelect = rootEl.querySelector('[data-calc-tier]');
    const fxBadgeEl = rootEl.querySelector('[data-calc-fx-badge]');
    const fxChips = Array.from(rootEl.querySelectorAll('[data-calc-fx-chip]'));
    const fxInput = rootEl.querySelector('[data-calc-fx-input]');
    const fxErrorEl = rootEl.querySelector('[data-calc-fx-error]');
    const extraRange = rootEl.querySelector('[data-calc-extra]');
    const extraValueEl = rootEl.querySelector('[data-calc-extra-value]');
    const dlcCheckbox = rootEl.querySelector('[data-calc-dlc]');
    const dlcHintEl = rootEl.querySelector('[data-calc-dlc-hint]');
    const roundCheckbox = rootEl.querySelector('[data-calc-round]');

    // Блок результату
    const statusBadgeEl = rootEl.querySelector('[data-calc-status-badge]');
    const discountBadgeEl = rootEl.querySelector('[data-calc-discount-badge]');
    const totalEl = rootEl.querySelector('[data-calc-total]');
    const avgEstimateEl = rootEl.querySelector('[data-calc-avg-estimate]');
    const avgDiscountTextEl = rootEl.querySelector('[data-calc-avg-discount-text]');
    const savingsBarEl = rootEl.querySelector('[data-calc-savings-bar]');
    const fullEl = rootEl.querySelector('[data-calc-full]');
    const savingsEl = rootEl.querySelector('[data-calc-savings]');
    const fxLabelPctEl = rootEl.querySelector('[data-calc-fx-label-pct]');
    const fxAmountEl = rootEl.querySelector('[data-calc-fx-amount]');
    const summaryBannerEl = rootEl.querySelector('[data-calc-summary-banner]');
    const copyBtn = rootEl.querySelector('[data-calc-copy]');
    const copyLabelEl = rootEl.querySelector('[data-calc-copy-label]');

    if (!searchInput || !gamesListEl || !tierSelect || !fxInput || !totalEl) return;

    // Внутрішній ізольований стан екземпляру віджета
    const state = {
      selectedGames: [],
      dismissedWishlistIds: new Set(),
      currentSuggestions: [],
      activeSuggestionIdx: -1,
      pendingCustomTitle: '',
      lastForecast: null,
      isCopyLocked: false,
      copySessionId: 0,
      feedbackTimer: null
    };

    if (dbCountEl) {
      dbCountEl.textContent = 'У локальній базі Steam: ' + pluralizeGames(RAW_DB.length) + ' з діапазонами цін';
    }

    // ========================================================================
    // Допоміжні функції інтерфейсу (зворотний зв'язок, статуси, підказки)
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
        searchFeedbackEl.classList.add('bg-red-500/10', 'border-red-500/35', 'text-red-300');
      } else if (tone === 'warning') {
        searchFeedbackEl.classList.add('bg-amber-500/10', 'border-amber-400/35', 'text-amber-200');
      } else {
        searchFeedbackEl.classList.add('bg-brand/10', 'border-brand/30', 'text-emerald-200');
      }

      state.feedbackTimer = window.setTimeout(function () {
        searchFeedbackEl.classList.add('hidden');
        state.feedbackTimer = null;
      }, 4200);
    }

    function hasGameInList(gameId, title) {
      const norm = normalizeText(title);
      return state.selectedGames.some(function (g) {
        return g.id === gameId || normalizeText(g.title) === norm;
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
        saleTier: SALE_TIERS[tierSelect.value] ? tierSelect.value : 'seasonal',
        fxValid: fxCheck.valid,
        fxRatePct: fxCheck.valid ? fxCheck.value : 0,
        fxMessage: fxCheck.message,
        extraDiscountPct: Math.max(0, Math.min(LIMITS.MAX_EXTRA_DISCOUNT, parseInt(extraRange.value, 10) || 0)),
        includeDlc: Boolean(dlcCheckbox && dlcCheckbox.checked),
        roundToWallet: Boolean(roundCheckbox && roundCheckbox.checked)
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
      const matches = searchGames(trimmed, LIMITS.SUGGESTIONS_LIMIT);
      const opts = getCurrentOptions();

      suggestionsEl.textContent = '';
      state.currentSuggestions = [];
      state.activeSuggestionIdx = -1;

      matches.forEach(function (dbGame, idx) {
        const alreadyAdded = hasGameInList(dbGame.id, dbGame.title);
        const range = (dbGame.sales && dbGame.sales[opts.saleTier]) || [dbGame.basePrice, dbGame.basePrice];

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
        titleSpan.className = 'text-xs sm:text-sm font-semibold text-white truncate';
        titleSpan.textContent = dbGame.title;
        titleLine.appendChild(titleSpan);

        if (alreadyAdded) {
          const addedBadge = document.createElement('span');
          addedBadge.className = 'px-1.5 py-0.5 rounded bg-brand/15 border border-brand/30 text-[10px] font-bold text-brand shrink-0';
          addedBadge.textContent = 'У списку';
          titleLine.appendChild(addedBadge);
        }

        const genreLine = document.createElement('div');
        genreLine.className = 'text-[11px] text-slate-400 truncate mt-0.5';
        genreLine.textContent = dbGame.genre;

        leftWrap.appendChild(titleLine);
        leftWrap.appendChild(genreLine);

        const rightWrap = document.createElement('div');
        rightWrap.className = 'text-right shrink-0 tabular-nums';

        const rangeSpan = document.createElement('div');
        rangeSpan.className = 'text-xs sm:text-sm font-bold text-brand';
        rangeSpan.textContent = formatUAHRange(range[0], range[1]);

        const baseSpan = document.createElement('div');
        baseSpan.className = 'text-[11px] text-slate-400 line-through';
        baseSpan.textContent = formatUAH(dbGame.basePrice);

        rightWrap.appendChild(rangeSpan);
        rightWrap.appendChild(baseSpan);

        li.appendChild(leftWrap);
        li.appendChild(rightWrap);

        li.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
        });
        li.addEventListener('click', function () {
          addGameFromDb(dbGame);
        });

        suggestionsEl.appendChild(li);
        state.currentSuggestions.push({ type: 'db', game: dbGame });
      });

      // Якщо користувач ввів назву >= 2 символи і точного збігу в базі немає — додаємо пункт ручного додавання
      if (trimmed.length >= 2 && !findExactDbMatch(trimmed)) {
        const customIdx = state.currentSuggestions.length;
        const customLi = document.createElement('li');
        customLi.id = 'calc-sugg-' + customIdx;
        customLi.setAttribute('role', 'option');
        customLi.setAttribute('aria-selected', 'false');
        customLi.className = 'flex items-center justify-between gap-3 px-3.5 py-3 min-h-[50px] cursor-pointer bg-surface-dark/90 hover:bg-sky-500/15 transition-colors';

        const textSpan = document.createElement('span');
        textSpan.className = 'text-xs font-semibold text-sky-300';
        textSpan.textContent = 'Додати «' + trimmed.slice(0, 50) + '» вручну з власною ціною';

        const plusSpan = document.createElement('span');
        plusSpan.className = 'text-xs font-bold text-white px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 shrink-0';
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
    // Операції зі списком доданих ігор (додавання, видалення, очищення, Wishlist)
    // ========================================================================

    function addGameRecord(record, feedbackMsg) {
      if (state.selectedGames.length >= LIMITS.MAX_GAMES) {
        showSearchFeedback('Досягнуто ліміт ' + LIMITS.MAX_GAMES + ' ігор у списку. Видаліть зайві позиції.', 'error');
        return false;
      }
      if (hasGameInList(record.id, record.title)) {
        showSearchFeedback('Гра «' + record.title + '» вже є у списку.', 'warning');
        return false;
      }

      state.selectedGames.push(record);
      hideCustomRow();
      closeSuggestions();
      searchInput.value = '';
      if (feedbackMsg) {
        showSearchFeedback(feedbackMsg, 'success');
      }
      recalculateAndRender();
      return true;
    }

    function addGameFromDb(dbEntry) {
      addGameRecord(
        cloneDbGame(dbEntry, false),
        'Додано «' + dbEntry.title + '» до списку розрахунку.'
      );
    }

    function removeGameById(gameId) {
      const idx = state.selectedGames.findIndex(function (g) {
        return g.id === gameId;
      });
      if (idx === -1) return;
      const removed = state.selectedGames[idx];
      if (removed.fromWishlist) {
        state.dismissedWishlistIds.add(removed.id);
      }
      state.selectedGames.splice(idx, 1);
      showSearchFeedback('Видалено «' + removed.title + '» зі списку.', 'warning');
      recalculateAndRender();
    }

    function clearAllGames() {
      if (state.selectedGames.length === 0) return;
      state.selectedGames.forEach(function (g) {
        if (g.fromWishlist) state.dismissedWishlistIds.add(g.id);
      });
      state.selectedGames = [];
      hideCustomRow();
      showSearchFeedback('Список ігор очищено.', 'warning');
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
        if (
          enriched &&
          !state.dismissedWishlistIds.has(enriched.id) &&
          !hasGameInList(enriched.id, enriched.title)
        ) {
          state.selectedGames.push(enriched);
          addedCount += 1;
        }
      }

      if (addedCount > 0) {
        if (!opts.silent) {
          showSearchFeedback('Автоматично підтягнуто ' + pluralizeGames(addedCount) + ' із вашого Steam Wishlist.', 'success');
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
    // Рендеринг списку доданих ігор (ліва половина віджета)
    // ========================================================================

    function renderSelectedGamesList(forecastItems, tierShortLabel) {
      if (listCountEl) {
        listCountEl.textContent = pluralizeGames(state.selectedGames.length);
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

      forecastItems.forEach(function (item) {
        const g = item.game;
        const li = document.createElement('li');
        li.className = 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 p-3 rounded-xl bg-surface border border-subtle hover:border-slate-500/70 transition-colors';

        // Верхній рядок на мобільних (назва + бейджі + кнопка видалення справа); на sm+ кнопка переходить праворуч від ціни
        const topRow = document.createElement('div');
        topRow.className = 'flex items-start justify-between gap-2 min-w-0 sm:flex-1';

        const infoDiv = document.createElement('div');
        infoDiv.className = 'min-w-0 flex-1';

        const titleP = document.createElement('p');
        titleP.className = 'text-sm font-bold text-white leading-snug break-words';
        titleP.textContent = g.title;

        const metaDiv = document.createElement('div');
        metaDiv.className = 'flex flex-wrap items-center gap-1.5 mt-1';

        const genreTag = document.createElement('span');
        genreTag.className = 'text-[11px] text-slate-400';
        genreTag.textContent = g.genre;
        metaDiv.appendChild(genreTag);

        if (g.fromWishlist) {
          const wlPill = document.createElement('span');
          wlPill.className = 'px-1.5 py-0.5 rounded bg-brand/15 border border-brand/30 text-[10px] font-bold text-brand';
          wlPill.textContent = 'Wishlist';
          metaDiv.appendChild(wlPill);
        } else if (g.isCustom) {
          const customPill = document.createElement('span');
          customPill.className = 'px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-[10px] font-bold text-sky-300';
          customPill.textContent = 'Власна';
          metaDiv.appendChild(customPill);
        }

        if (item.dlcIncluded) {
          const dlcPill = document.createElement('span');
          dlcPill.className = 'px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-[10px] font-bold text-amber-300';
          dlcPill.textContent = '+DLC';
          metaDiv.appendChild(dlcPill);
        }

        infoDiv.appendChild(titleP);
        infoDiv.appendChild(metaDiv);

        // Кнопка видалення для мобільного (< sm) у верхньому правому куті картки
        const removeBtnMobile = document.createElement('button');
        removeBtnMobile.type = 'button';
        removeBtnMobile.setAttribute('data-calc-remove-id', g.id);
        removeBtnMobile.setAttribute('aria-label', 'Видалити ' + g.title + ' зі списку');
        removeBtnMobile.title = 'Видалити зі списку';
        removeBtnMobile.className = 'sm:hidden min-w-[44px] min-h-[44px] rounded-xl bg-surface-dark hover:bg-red-500/15 border border-subtle hover:border-red-500/45 text-slate-400 hover:text-red-300 inline-flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';
        removeBtnMobile.appendChild(createTrashIconSvg());

        topRow.appendChild(infoDiv);
        topRow.appendChild(removeBtnMobile);

        // Нижній рядок на мобільних / права частина на sm+: ціна + кнопка видалення для sm+
        const rightGroup = document.createElement('div');
        rightGroup.className = 'flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t border-subtle/60 sm:border-t-0 shrink-0';

        const priceBox = document.createElement('div');
        priceBox.className = 'flex sm:flex-col items-baseline sm:items-end justify-between gap-1.5 sm:gap-0.5 w-full sm:w-auto tabular-nums';

        const saleRangeEl = document.createElement('div');
        saleRangeEl.className = 'text-xs sm:text-sm font-extrabold text-brand whitespace-nowrap order-2 sm:order-1';
        saleRangeEl.textContent = formatUAHRange(item.saleMin, item.saleMax);
        saleRangeEl.title = tierShortLabel + ': діапазон очікуваної ціни';

        const baseMetaEl = document.createElement('div');
        baseMetaEl.className = 'text-[11px] text-slate-400 whitespace-nowrap order-1 sm:order-2';

        const strikeSpan = document.createElement('span');
        strikeSpan.className = 'line-through mr-1';
        strikeSpan.textContent = formatUAH(item.fullPrice);

        const discSpan = document.createElement('span');
        discSpan.className = 'text-slate-300 font-semibold';
        discSpan.textContent = formatDiscountRange(item.discMinPct, item.discMaxPct);

        baseMetaEl.appendChild(strikeSpan);
        baseMetaEl.appendChild(discSpan);

        priceBox.appendChild(saleRangeEl);
        priceBox.appendChild(baseMetaEl);

        const removeBtnDesktop = document.createElement('button');
        removeBtnDesktop.type = 'button';
        removeBtnDesktop.setAttribute('data-calc-remove-id', g.id);
        removeBtnDesktop.setAttribute('aria-label', 'Видалити ' + g.title + ' зі списку');
        removeBtnDesktop.title = 'Видалити зі списку';
        removeBtnDesktop.className = 'hidden sm:inline-flex min-w-[44px] min-h-[44px] rounded-xl bg-surface-dark hover:bg-red-500/15 border border-subtle hover:border-red-500/45 text-slate-400 hover:text-red-300 items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';
        removeBtnDesktop.appendChild(createTrashIconSvg());

        rightGroup.appendChild(priceBox);
        rightGroup.appendChild(removeBtnDesktop);

        li.appendChild(topRow);
        li.appendChild(rightGroup);
        fragment.appendChild(li);
      });

      gamesListEl.appendChild(fragment);
    }

    // ========================================================================
    // Рендеринг FX-чіпів, розрахунку та прогнозу (права половина віджета)
    // ========================================================================

    function syncFxChipsUI(fxRatePct, isValid) {
      fxChips.forEach(function (chip) {
        const chipVal = parseFloat(chip.dataset.calcFxChip);
        const active = isValid && Math.abs(chipVal - fxRatePct) < 0.001;
        chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) {
          chip.classList.add('border-brand', 'bg-brand/15', 'text-white');
          chip.classList.remove('border-subtle', 'bg-surface', 'text-slate-300');
        } else {
          chip.classList.remove('border-brand', 'bg-brand/15', 'text-white');
          chip.classList.add('border-subtle', 'bg-surface', 'text-slate-300');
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
        statusBadgeEl.classList.add('bg-red-500/15', 'border-red-500/35', 'text-red-300');
      } else {
        statusBadgeEl.classList.add('bg-surface-dark', 'border-subtle', 'text-slate-300');
      }
    }

    function renderEmptyOrErrorOutput(mode, bannerText) {
      state.lastForecast = null;
      totalEl.textContent = '—';
      if (discountBadgeEl) {
        discountBadgeEl.textContent = mode === 'error' ? 'Помилка' : '—';
        discountBadgeEl.className = mode === 'error'
          ? 'px-2 py-0.5 rounded-md bg-red-500/20 text-red-300 text-xs font-extrabold tabular-nums'
          : 'px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs font-extrabold tabular-nums';
      }
      if (avgEstimateEl) {
        avgEstimateEl.textContent = mode === 'error'
          ? 'Виправте некоректне значення поправки на обмін валют'
          : 'Додайте хоча б одну гру ліворуч для побудови прогнозу';
        avgEstimateEl.className = mode === 'error'
          ? 'text-xs text-red-300 font-medium mt-1.5 tabular-nums'
          : 'text-xs text-slate-400 font-medium mt-1.5 tabular-nums';
      }
      if (avgDiscountTextEl) avgDiscountTextEl.textContent = '0%';
      if (savingsBarEl) savingsBarEl.style.width = '0%';
      if (fullEl) fullEl.textContent = '—';
      if (savingsEl) savingsEl.textContent = '—';
      if (fxAmountEl) {
        fxAmountEl.textContent = mode === 'error' ? '—' : '0 ₴';
        fxAmountEl.className = 'font-semibold text-slate-300 whitespace-nowrap shrink-0';
      }

      if (summaryBannerEl) {
        summaryBannerEl.textContent = bannerText;
        summaryBannerEl.className = mode === 'error'
          ? 'p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-200 leading-relaxed'
          : 'p-3.5 rounded-xl bg-surface-dark border border-subtle text-xs text-slate-300 leading-relaxed';
      }

      setStatusBadge(mode === 'error' ? 'Помилка параметра' : 'Очікує вибір ігор', mode === 'error' ? 'error' : 'idle');

      if (copyBtn) {
        copyBtn.disabled = true;
      }
    }

    function recalculateAndRender() {
      // Інвалідуємо попередню сесію копіювання, щоб кнопка не застрягала при зміні параметрів
      state.copySessionId += 1;
      state.isCopyLocked = false;
      if (copyLabelEl) {
        copyLabelEl.textContent = 'Скопіювати прогноз бюджету';
      }

      const opts = getCurrentOptions();

      // Оновлюємо індикатори повзунка та FX
      if (extraValueEl) {
        extraValueEl.textContent = opts.extraDiscountPct > 0 ? ('+' + opts.extraDiscountPct + '%') : '0%';
      }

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

      // Спочатку рахуємо індивідуальні діапазони для рендерингу списку ігор ліворуч
      const previewForecast = calculatePortfolioForecast(state.selectedGames, {
        saleTier: opts.saleTier,
        fxRatePct: opts.fxValid ? opts.fxRatePct : 0,
        extraDiscountPct: opts.extraDiscountPct,
        includeDlc: opts.includeDlc,
        roundToWallet: opts.roundToWallet
      });

      renderSelectedGamesList(previewForecast.items, previewForecast.tierShortLabel);

      // Оновлюємо підказку DLC
      if (dlcHintEl) {
        if (state.selectedGames.length === 0) {
          dlcHintEl.textContent = 'за цінами бази';
        } else if (previewForecast.dlcBaseTotal > 0) {
          dlcHintEl.textContent = '+' + formatUAH(previewForecast.dlcBaseTotal) + ' базово';
        } else {
          dlcHintEl.textContent = 'немає платних DLC';
        }
      }

      // Перевірка помилки FX (Fail-Safe захист)
      if (!opts.fxValid) {
        renderEmptyOrErrorOutput('error', opts.fxMessage);
        return;
      }

      // Перевірка порожнього списку
      if (state.selectedGames.length === 0) {
        renderEmptyOrErrorOutput(
          'empty',
          'Оберіть ігри зі списку бази Steam або підтягніть Wishlist, щоб отримати прогноз витрат із урахуванням типових коливань знижок.'
        );
        return;
      }

      // Успішний розрахунок діапазону бюджету
      state.lastForecast = previewForecast;

      totalEl.textContent = formatUAHRange(previewForecast.finalMin, previewForecast.finalMax);

      if (discountBadgeEl) {
        discountBadgeEl.textContent = formatDiscountRange(previewForecast.netDiscMin, previewForecast.netDiscMax);
        discountBadgeEl.className = 'px-2 py-0.5 rounded-md bg-brand text-black text-xs font-extrabold tabular-nums';
      }

      if (avgEstimateEl) {
        let avgLine = 'Середній орієнтир: ' + formatUAH(previewForecast.avgFinal);
        if (previewForecast.roundToWallet) {
          avgLine += ' (з округленням до 50 ₴)';
        }
        avgEstimateEl.textContent = avgLine;
        avgEstimateEl.className = 'text-xs text-brand font-semibold mt-1.5 tabular-nums';
      }

      if (avgDiscountTextEl) {
        avgDiscountTextEl.textContent = 'у середньому -' + previewForecast.avgDiscPct + '%';
      }

      if (savingsBarEl) {
        const barPct = Math.max(4, Math.min(100, Math.round((previewForecast.avgDiscPct / LIMITS.MAX_TOTAL_DISCOUNT) * 100)));
        savingsBarEl.style.width = barPct + '%';
      }

      if (fullEl) {
        fullEl.textContent = formatUAH(previewForecast.fullTotal);
      }

      if (savingsEl) {
        savingsEl.textContent = formatUAHRange(previewForecast.savingsMin, previewForecast.savingsMax);
      }

      if (fxAmountEl) {
        if (previewForecast.fxRatePct > 0) {
          fxAmountEl.textContent = '+' + formatUAHRange(previewForecast.fxMin, previewForecast.fxMax);
          fxAmountEl.className = 'font-semibold text-amber-300 whitespace-nowrap shrink-0';
        } else {
          fxAmountEl.textContent = '0 ₴';
          fxAmountEl.className = 'font-semibold text-slate-300 whitespace-nowrap shrink-0';
        }
      }

      if (summaryBannerEl) {
        const parts = [
          'Прогноз на «' + previewForecast.tierShortLabel + '» для ' + pluralizeGames(previewForecast.count) + ':',
          'бюджет ' + formatUAHRange(previewForecast.finalMin, previewForecast.finalMax),
          '(у середньому ' + formatUAH(previewForecast.avgFinal) + ').',
          'Очікувана економія складе ' + formatUAHRange(previewForecast.savingsMin, previewForecast.savingsMax) + '.'
        ];
        if (previewForecast.fxRatePct > 0) {
          parts.push('Враховано конвертацію валют +' + formatPercent(previewForecast.fxRatePct) + '.');
        }
        summaryBannerEl.textContent = parts.join(' ');
        summaryBannerEl.className = 'p-3.5 rounded-xl bg-brand/10 border border-brand/25 text-xs text-slate-200 leading-relaxed';
      }

      setStatusBadge('Прогноз актуальний', 'ok');

      if (copyBtn) {
        copyBtn.disabled = false;
      }
    }

    // ========================================================================
    // Формування текстового прогнозу для копіювання
    // ========================================================================

    function buildCopyableForecastText(f) {
      const lines = [
        'LootRadar — Прогноз бюджету Steam Sale',
        'Розпродаж: ' + f.tierLabel,
        'Кількість ігор: ' + pluralizeGames(f.count),
        'Поправка на обмін валют: ' + (f.fxRatePct > 0 ? ('+' + formatPercent(f.fxRatePct)) : '0%'),
        'Опції: DLC ' + (f.includeDlc ? 'включено' : 'ні') +
          (f.extraDiscountPct > 0 ? (', бонус бандлів/кешбеку +' + f.extraDiscountPct + '%') : '') +
          (f.roundToWallet ? ', округлення до 50 ₴' : ''),
        '',
        'Список ігор (діапазон ціни на розпродажі):'
      ];

      f.items.forEach(function (item, idx) {
        const mark = item.game.fromWishlist ? ' [Wishlist]' : '';
        lines.push(
          (idx + 1) + '. ' + item.game.title + mark + ': ' +
          formatUAHRange(item.saleMin, item.saleMax) +
          ' (база ' + formatUAH(item.fullPrice) + ', ' + formatDiscountRange(item.discMinPct, item.discMaxPct) + ')'
        );
      });

      lines.push('');
      lines.push('Повна вартість без знижок: ' + formatUAH(f.fullTotal));
      if (f.fxRatePct > 0) {
        lines.push('Поправка на обмін валют (+' + formatPercent(f.fxRatePct) + '): +' + formatUAHRange(f.fxMin, f.fxMax));
      }
      lines.push('Прогнозований бюджет до сплати: ' + formatUAHRange(f.finalMin, f.finalMax));
      lines.push('Середній орієнтир: ' + formatUAH(f.avgFinal));
      lines.push('Очікувана економія: ' + formatUAHRange(f.savingsMin, f.savingsMax));

      return lines.join('\n');
    }

    // ========================================================================
    // Обробники подій (Event Listeners)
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
          addGameFromDb(picked.game);
        } else {
          openCustomRow(picked.title);
        }
        return;
      }

      const exact = findExactDbMatch(query);
      if (exact) {
        addGameFromDb(exact);
        return;
      }

      const topMatches = searchGames(query, 1);
      if (topMatches.length > 0 && normalizeText(topMatches[0].title).indexOf(normalizeText(query)) === 0) {
        addGameFromDb(topMatches[0]);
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
        if (state.currentSuggestions.length === 0) {
          renderSuggestions(searchInput.value);
        }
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

    // Ручне додавання гри (якщо гри немає в базі)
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
      addGameRecord(rec, 'Додано власну гру «' + rec.title + '» (' + formatUAH(rec.basePrice) + ').');
    }

    if (customConfirmBtn) {
      customConfirmBtn.addEventListener('click', confirmCustomGame);
    }

    if (customCancelBtn) {
      customCancelBtn.addEventListener('click', hideCustomRow);
    }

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

    // Делегування кліку на видалення окремої гри зі списку
    gamesListEl.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-calc-remove-id]');
      if (!btn) return;
      removeGameById(btn.getAttribute('data-calc-remove-id'));
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', clearAllGames);
    }

    // Кнопка синхронізації Wishlist / входу в Steam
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

    // Автоматичне реагування на зміну статусу входу та Wishlist у LootRadar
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

    if (extraRange) {
      extraRange.addEventListener('input', recalculateAndRender);
    }

    if (dlcCheckbox) {
      dlcCheckbox.addEventListener('change', recalculateAndRender);
    }

    if (roundCheckbox) {
      roundCheckbox.addEventListener('change', recalculateAndRender);
    }

    // Копіювання прогнозу з захистом від Double-Clicking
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

    // Первинна ініціалізація: підтягуємо Wishlist, якщо акаунт уже авторизовано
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
