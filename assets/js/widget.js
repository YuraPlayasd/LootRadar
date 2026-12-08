/**
 * LootRadar — Інтерактивний віджет «Калькулятор бюджету та економії Steam Sale»
 * Лабораторна робота № 11: «Розробка інтерактивних віджетів та обробка Edge Cases»
 * Стек: Vanilla JavaScript (ES6+, IIFE-ізоляція) + Tailwind CSS + HTML5 Validation + a11y
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. Конфігурація бізнес-правил та обмежень (Defensive Guards)
  // ==========================================================================

  const LIMITS = Object.freeze({
    MIN_GAMES: 1,
    MAX_GAMES: 50,
    MIN_PRICE: 50,
    MAX_PRICE: 5000,
    MIN_EXTRA_DISCOUNT: 0,
    MAX_EXTRA_DISCOUNT: 15,
    MAX_TOTAL_DISCOUNT: 90,
    ALERTS_BONUS_PCT: 5,
    DLC_ADDON_UAH: 250,
    COMMISSION_RATE: 0.03
  });

  const SALE_TIERS = Object.freeze({
    standard: { label: 'Тижневий розпродаж Steam', discountPct: 30 },
    seasonal: { label: 'Великий сезонний Steam Sale', discountPct: 55 },
    historical: { label: 'Полювання на Historical Low', discountPct: 75 }
  });

  const PRESETS = Object.freeze({
    indie: {
      gamesCount: 5,
      avgPrice: 350,
      saleTier: 'seasonal',
      extraDiscount: 5,
      useAlerts: true,
      includeDlc: false,
      includeCommission: false
    },
    aaa: {
      gamesCount: 3,
      avgPrice: 1200,
      saleTier: 'seasonal',
      extraDiscount: 5,
      useAlerts: true,
      includeDlc: false,
      includeCommission: false
    },
    historical: {
      gamesCount: 5,
      avgPrice: 1000,
      saleTier: 'historical',
      extraDiscount: 10,
      useAlerts: true,
      includeDlc: true,
      includeCommission: true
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
    warning: [
      'border-amber-400',
      'hover:border-amber-300',
      'ring-1',
      'ring-amber-400/25',
      'focus:border-sky-400',
      'focus:ring-2',
      'focus:ring-sky-400/35'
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

  const ALL_STATE_CLASSES = Array.from(
    new Set([
      ...FIELD_STATE_CLASSES.neutral,
      ...FIELD_STATE_CLASSES.error,
      ...FIELD_STATE_CLASSES.warning,
      ...FIELD_STATE_CLASSES.success
    ])
  );

  // Дозволений формат числового рядка (цілі або дробові з крапкою/комою, з опційним знаком)
  const STRICT_NUMBER_REGEX = /^[+-]?\d+(?:[.,]\d+)?$/;

  // ==========================================================================
  // 2. Чисті функції валідації, нормалізації та обчислення (Pure Functions)
  // ==========================================================================

  /**
   * Форматування суми у гривнях з пробілами між розрядами (UAH)
   */
  function formatUAH(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
      return '—';
    }
    return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₴';
  }

  /**
   * Коректне відмінювання іменника «гра» українською мовою
   */
  function pluralizeGames(count) {
    const abs = Math.abs(Math.trunc(count)) % 100;
    const lastDigit = abs % 10;
    if (abs >= 11 && abs <= 19) return 'ігор';
    if (lastDigit === 1) return 'гра';
    if (lastDigit >= 2 && lastDigit <= 4) return 'гри';
    return 'ігор';
  }

  /**
   * Захисний парсер і валідатор числового поля (Рівень 2 захисту)
   */
  function validateNumericInput(inputEl, options) {
    const {
      min,
      max,
      fieldLabel,
      unitText,
      zeroMessage,
      negativeMessage,
      emptyMessage
    } = options;

    if (!inputEl) {
      return { valid: false, value: null, normalized: false, message: 'Елемент поля недоступний.' };
    }

    // Обробка невалідного символьного вводу в <input type="number"> (напр. "abc", "1e500", "--5")
    if (inputEl.validity && inputEl.validity.badInput) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: 'Введено некоректні символи. Використовуйте лише цифри.'
      };
    }

    const rawValue = typeof inputEl.value === 'string' ? inputEl.value.trim() : '';

    if (rawValue === '') {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: emptyMessage
      };
    }

    if (!STRICT_NUMBER_REGEX.test(rawValue)) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: 'Некоректний формат числа. Введіть числове значення без літер і спецсимволів.'
      };
    }

    const normalizedStr = rawValue.replace(',', '.');
    const parsed = parseFloat(normalizedStr);

    if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: `Значення перевищує допустимі межі (${min}–${max.toLocaleString('uk-UA')}${unitText}).`
      };
    }

    if (parsed < 0) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: negativeMessage
      };
    }

    if (parsed === 0) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: zeroMessage
      };
    }

    if (parsed < min) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: `${fieldLabel} має бути не менше ${min}${unitText}.`
      };
    }

    if (parsed > max) {
      return {
        valid: false,
        value: null,
        normalized: false,
        message: `Перевищено максимум: ${fieldLabel.toLowerCase()} не може перевищувати ${max.toLocaleString('uk-UA')}${unitText}.`
      };
    }

    // Нормалізація дробових чисел (наприклад, 2.5 -> 3)
    if (!Number.isInteger(parsed)) {
      const rounded = Math.min(max, Math.max(min, Math.round(parsed)));
      return {
        valid: true,
        value: rounded,
        normalized: true,
        original: parsed,
        message: `Дробове значення ${rawValue} автоматично округлено до ${rounded}${unitText}.`
      };
    }

    return {
      valid: true,
      value: parseInt(String(parsed), 10),
      normalized: false,
      message: ''
    };
  }

  /**
   * Перевірка значення <select> за білим списком тарифів розпродажу
   */
  function validateSaleTier(selectEl) {
    const tierKey = selectEl && typeof selectEl.value === 'string' ? selectEl.value.trim() : '';
    if (!Object.prototype.hasOwnProperty.call(SALE_TIERS, tierKey)) {
      return {
        valid: false,
        key: null,
        tier: null,
        message: 'Оберіть коректну стратегію розпродажу Steam зі списку.'
      };
    }
    return {
      valid: true,
      key: tierKey,
      tier: SALE_TIERS[tierKey],
      message: ''
    };
  }

  /**
   * Захисне зчитування діапазону повзунка (0–15%)
   */
  function sanitizeExtraDiscount(rangeEl) {
    if (!rangeEl) return 0;
    const parsed = parseInt(rangeEl.value, 10);
    if (Number.isNaN(parsed) || !Number.isFinite(parsed)) return 0;
    return Math.min(LIMITS.MAX_EXTRA_DISCOUNT, Math.max(LIMITS.MIN_EXTRA_DISCOUNT, parsed));
  }

  /**
   * Чиста функція обчислення бюджету та економії Steam Sale (Pure Function)
   */
  function calculateSteamBudget(params) {
    if (!params || typeof params !== 'object') {
      return { ok: false };
    }

    const {
      gamesCount,
      avgPrice,
      tierKey,
      extraDiscountPct,
      useAlerts,
      includeDlc,
      includeCommission
    } = params;

    if (
      !Number.isInteger(gamesCount) ||
      gamesCount < LIMITS.MIN_GAMES ||
      gamesCount > LIMITS.MAX_GAMES ||
      !Number.isFinite(avgPrice) ||
      avgPrice < LIMITS.MIN_PRICE ||
      avgPrice > LIMITS.MAX_PRICE ||
      !Object.prototype.hasOwnProperty.call(SALE_TIERS, tierKey)
    ) {
      return { ok: false };
    }

    // Захисне обмеження додаткової знижки з повзунка в межах 0–15%
    const safeExtra = Number.isFinite(extraDiscountPct)
      ? Math.min(LIMITS.MAX_EXTRA_DISCOUNT, Math.max(LIMITS.MIN_EXTRA_DISCOUNT, Math.round(extraDiscountPct)))
      : 0;

    // Сумарна знижка (базова за стратегією + бонус повзунка + алерти), лімітована стелею 90%
    const baseDiscountPct = SALE_TIERS[tierKey].discountPct;
    const alertsBonusPct = Boolean(useAlerts) ? LIMITS.ALERTS_BONUS_PCT : 0;
    const rawDiscountPct = baseDiscountPct + safeExtra + alertsBonusPct;
    const effectiveDiscountPct = Math.min(LIMITS.MAX_TOTAL_DISCOUNT, rawDiscountPct);
    const isDiscountCapped = rawDiscountPct > LIMITS.MAX_TOTAL_DISCOUNT;

    // Повна вартість кошика без знижок (з урахуванням доплати за DLC +250 ₴/гра)
    const dlcPerGame = Boolean(includeDlc) ? LIMITS.DLC_ADDON_UAH : 0;
    const unitBasePrice = avgPrice + dlcPerGame;
    const fullTotal = gamesCount * unitBasePrice;

    // Сума після застосування знижки та опційний резерв банківської конвертації (+3%)
    const discountedSubtotal = Math.round(fullTotal * (1 - effectiveDiscountPct / 100));
    const commissionAmount = Boolean(includeCommission)
      ? Math.round(discountedSubtotal * LIMITS.COMMISSION_RATE)
      : 0;

    // Фінальний бюджет до сплати, чиста економія та еквівалент безкоштовних ігор
    const finalTotal = discountedSubtotal + commissionAmount;
    const savingsAmount = Math.max(0, fullTotal - finalTotal);
    const savedGamesEquiv = unitBasePrice > 0 ? Math.floor(savingsAmount / unitBasePrice) : 0;

    // Фінальний Fail-Safe гвард проти Infinity або від'ємного підсумку
    if (
      !Number.isFinite(fullTotal) ||
      !Number.isFinite(finalTotal) ||
      !Number.isFinite(savingsAmount) ||
      finalTotal < 0
    ) {
      return { ok: false };
    }

    return {
      ok: true,
      gamesCount,
      unitBasePrice,
      fullTotal,
      effectiveDiscountPct,
      isDiscountCapped,
      discountedSubtotal,
      commissionAmount,
      finalTotal,
      savingsAmount,
      savedGamesEquiv,
      tierLabel: SALE_TIERS[tierKey].label
    };
  }

  // ==========================================================================
  // 3. Ізольований контролер одного екземпляра віджета (Multi-Instance Ready)
  // ==========================================================================

  function initSavingsCalculator(rootEl) {
    if (!rootEl || rootEl.dataset.lrCalcBound === 'true') return;

    const q = (selector) => rootEl.querySelector(selector);

    // Обов'язкові елементи керування
    const gamesInput = q('[data-calc-games]');
    const priceInput = q('[data-calc-price]');
    const tierSelect = q('[data-calc-tier]');
    const extraRange = q('[data-calc-extra]');
    const alertsCheckbox = q('[data-calc-alerts]');
    const dlcCheckbox = q('[data-calc-dlc]');
    const commissionCheckbox = q('[data-calc-commission]');

    // Елементи помилок / підказок
    const gamesError = q('[data-calc-games-error]');
    const priceError = q('[data-calc-price-error]');
    const tierError = q('[data-calc-tier-error]');
    const extraBadge = q('[data-calc-extra-value]');

    // Елементи виведення результату
    const statusBadge = q('[data-calc-status-badge]');
    const totalPriceEl = q('[data-calc-total]');
    const fullPriceEl = q('[data-calc-full]');
    const savingsAmountEl = q('[data-calc-savings]');
    const discountBadgeEl = q('[data-calc-discount-badge]');
    const commissionRowEl = q('[data-calc-commission-row]');
    const commissionAmountEl = q('[data-calc-commission-amount]');
    const freeGamesEl = q('[data-calc-free-equiv]');
    const savingsBarEl = q('[data-calc-savings-bar]');
    const summaryBannerEl = q('[data-calc-summary-banner]');

    // Кнопки дій та пресети
    const presetButtons = Array.from(rootEl.querySelectorAll('[data-calc-preset]'));
    const copyBtn = q('[data-calc-copy]');
    const copyBtnLabel = q('[data-calc-copy-label]');
    const resetBtn = q('[data-calc-reset]');
    const formEl = q('[data-calc-form]');

    // Захист від відсутніх критичних DOM-елементів (запобігає TypeError: null)
    if (!gamesInput || !priceInput || !tierSelect || !totalPriceEl) {
      return;
    }

    rootEl.dataset.lrCalcBound = 'true';

    let lastValidResult = null;
    let isCopyLocked = false;
    let copyResetTimer = null;
    let copySessionId = 0;

    /**
     * Безпечне оновлення іконки стану поля (без використання innerHTML)
     */
    function setFieldIcon(inputEl, state) {
      const iconBox = inputEl && inputEl.parentElement
        ? inputEl.parentElement.querySelector('[data-calc-icon]')
        : null;
      if (!iconBox) return;

      if (state === 'neutral') {
        iconBox.classList.remove('flex');
        iconBox.classList.add('hidden');
        iconBox.replaceChildren();
        return;
      }

      const icon = document.createElement('i');
      if (state === 'error') {
        icon.className = 'fa-solid fa-circle-exclamation text-red-400';
      } else if (state === 'warning') {
        icon.className = 'fa-solid fa-circle-info text-amber-400';
      } else {
        icon.className = 'fa-solid fa-circle-check text-green-400';
      }
      iconBox.replaceChildren(icon);
      iconBox.classList.remove('hidden');
      iconBox.classList.add('flex');
    }

    /**
     * Динамічне перемикання Tailwind-класів та повідомлення під полем (виключно textContent)
     */
    function setFieldFeedback(inputEl, messageEl, state, message) {
      if (!inputEl) return;

      inputEl.classList.remove(...ALL_STATE_CLASSES);
      inputEl.classList.add(...(FIELD_STATE_CLASSES[state] || FIELD_STATE_CLASSES.neutral));
      setFieldIcon(inputEl, state);

      if (state === 'error') {
        inputEl.setAttribute('aria-invalid', 'true');
      } else if (state === 'success' || state === 'warning') {
        inputEl.setAttribute('aria-invalid', 'false');
      } else {
        inputEl.removeAttribute('aria-invalid');
      }

      if (!messageEl) return;

      const textSpan = messageEl.querySelector('[data-calc-msg-text]');
      const iconEl = messageEl.querySelector('i');

      if ((state === 'error' || state === 'warning') && message) {
        if (textSpan) {
          textSpan.textContent = message;
        } else {
          messageEl.textContent = message;
        }
        messageEl.classList.remove('hidden', 'text-red-400', 'text-amber-300');
        messageEl.classList.add('flex', state === 'error' ? 'text-red-400' : 'text-amber-300');
        if (iconEl) {
          iconEl.className = state === 'error'
            ? 'fa-solid fa-circle-exclamation text-xs shrink-0'
            : 'fa-solid fa-circle-info text-xs shrink-0';
        }
      } else {
        if (textSpan) textSpan.textContent = '';
        messageEl.classList.remove('flex');
        messageEl.classList.add('hidden');
      }
    }

    /**
     * Оновлення стану кнопки копіювання (блокування при помилці або активному таймері)
     */
    function updateCopyButtonState(canCopy) {
      if (!copyBtn) return;
      const shouldDisable = !canCopy || isCopyLocked;
      copyBtn.disabled = shouldDisable;
      copyBtn.setAttribute('aria-disabled', shouldDisable ? 'true' : 'false');
    }

    /**
     * Рендеринг безпечного стану помилки в блоці результату (Fail-Safe, без NaN / Infinity)
     */
    function renderInvalidState(errorMessages) {
      lastValidResult = null;
      copySessionId += 1;
      clearTimeout(copyResetTimer);
      isCopyLocked = false;
      if (copyBtnLabel) copyBtnLabel.textContent = 'Скопіювати план бюджету';

      totalPriceEl.textContent = '—';
      if (fullPriceEl) fullPriceEl.textContent = '—';
      if (savingsAmountEl) savingsAmountEl.textContent = '—';
      if (discountBadgeEl) {
        discountBadgeEl.textContent = '0%';
        discountBadgeEl.classList.remove('bg-brand', 'text-black');
        discountBadgeEl.classList.add('bg-slate-700', 'text-slate-300');
      }
      if (commissionAmountEl) {
        commissionAmountEl.textContent = '0 ₴';
        commissionAmountEl.classList.remove('text-amber-300');
        commissionAmountEl.classList.add('text-slate-400');
      }
      if (freeGamesEl) {
        freeGamesEl.textContent = 'Виправте некоректні поля для розрахунку';
        freeGamesEl.classList.remove('text-brand');
        freeGamesEl.classList.add('text-red-400');
      }
      if (savingsBarEl) savingsBarEl.style.width = '0%';

      if (statusBadge) {
        statusBadge.textContent = 'Потрібно виправити дані';
        statusBadge.classList.remove('bg-brand/15', 'border-brand/30', 'text-brand');
        statusBadge.classList.add('bg-red-500/15', 'border-red-500/40', 'text-red-300');
      }

      if (summaryBannerEl) {
        summaryBannerEl.textContent = errorMessages[0] || 'Перевірте введені параметри калькулятора.';
        summaryBannerEl.classList.remove('bg-brand/10', 'border-brand/25', 'text-slate-200');
        summaryBannerEl.classList.add('bg-red-500/10', 'border-red-500/30', 'text-red-200');
      }

      updateCopyButtonState(false);
    }

    /**
     * Рендеринг валідного результату (виключно через .textContent — Рівень 3 XSS-захисту)
     */
    function renderValidState(result) {
      lastValidResult = result;

      totalPriceEl.textContent = formatUAH(result.finalTotal);
      if (fullPriceEl) fullPriceEl.textContent = formatUAH(result.fullTotal);
      if (savingsAmountEl) savingsAmountEl.textContent = formatUAH(result.savingsAmount);

      if (discountBadgeEl) {
        discountBadgeEl.textContent = result.isDiscountCapped
          ? `-${result.effectiveDiscountPct}% (макс.)`
          : `-${result.effectiveDiscountPct}%`;
        discountBadgeEl.classList.remove('bg-slate-700', 'text-slate-300');
        discountBadgeEl.classList.add('bg-brand', 'text-black');
      }

      if (commissionRowEl && commissionAmountEl) {
        const hasCommission = result.commissionAmount > 0;
        commissionAmountEl.textContent = hasCommission
          ? '+' + formatUAH(result.commissionAmount)
          : '0 ₴';
        commissionAmountEl.classList.toggle('text-amber-300', hasCommission);
        commissionAmountEl.classList.toggle('text-slate-400', !hasCommission);
      }

      if (freeGamesEl) {
        freeGamesEl.classList.remove('text-red-400');
        freeGamesEl.classList.add('text-brand');
        if (result.savedGamesEquiv >= 1) {
          freeGamesEl.textContent = `Еквівалент: ${result.savedGamesEquiv} ${pluralizeGames(result.savedGamesEquiv)} безкоштовно`;
        } else {
          freeGamesEl.textContent = 'Економія покриває частину наступної покупки';
        }
      }

      if (savingsBarEl) {
        const barPct = Math.min(100, Math.max(0, result.effectiveDiscountPct));
        savingsBarEl.style.width = barPct + '%';
      }

      if (statusBadge) {
        statusBadge.textContent = 'Розрахунок актуальний';
        statusBadge.classList.remove('bg-red-500/15', 'border-red-500/40', 'text-red-300');
        statusBadge.classList.add('bg-brand/15', 'border-brand/30', 'text-brand');
      }

      if (summaryBannerEl) {
        const capNote = result.isDiscountCapped
          ? ' Досягнуто граничний поріг сумарної знижки 90%.'
          : '';
        summaryBannerEl.textContent =
          `Стратегія «${result.tierLabel}»: за ${result.gamesCount} ${pluralizeGames(result.gamesCount)} ви заощадите ${formatUAH(result.savingsAmount)}.${capNote}`;
        summaryBannerEl.classList.remove('bg-red-500/10', 'border-red-500/30', 'text-red-200');
        summaryBannerEl.classList.add('bg-brand/10', 'border-brand/25', 'text-slate-200');
      }

      updateCopyButtonState(true);
    }

    /**
     * Головний цикл перерахунку віджета (викликається на input/change)
     */
    function recalculate() {
      const extraDiscountPct = sanitizeExtraDiscount(extraRange);
      if (extraBadge) {
        extraBadge.textContent = `+${extraDiscountPct}%`;
      }

      const gamesCheck = validateNumericInput(gamesInput, {
        min: LIMITS.MIN_GAMES,
        max: LIMITS.MAX_GAMES,
        fieldLabel: 'Кількість ігор',
        unitText: '',
        emptyMessage: 'Введіть кількість ігор у списку покупок (від 1 до 50).',
        zeroMessage: 'Кількість ігор не може дорівнювати 0. Введіть від 1 до 50.',
        negativeMessage: 'Від’ємна кількість ігор заборонена. Введіть від 1 до 50.'
      });

      const priceCheck = validateNumericInput(priceInput, {
        min: LIMITS.MIN_PRICE,
        max: LIMITS.MAX_PRICE,
        fieldLabel: 'Середня ціна гри',
        unitText: ' ₴',
        emptyMessage: 'Введіть середню базову ціну гри в Steam (від 50 до 5 000 ₴).',
        zeroMessage: 'Базова ціна гри не може дорівнювати 0 ₴. Введіть від 50 до 5 000 ₴.',
        negativeMessage: 'Ціна гри не може бути від’ємною. Введіть від 50 до 5 000 ₴.'
      });

      const tierCheck = validateSaleTier(tierSelect);

      // Оновлення UI-станів кожного поля
      if (!gamesCheck.valid) {
        setFieldFeedback(gamesInput, gamesError, 'error', gamesCheck.message);
      } else if (gamesCheck.normalized) {
        setFieldFeedback(gamesInput, gamesError, 'warning', gamesCheck.message);
      } else {
        setFieldFeedback(gamesInput, gamesError, 'success', '');
      }

      if (!priceCheck.valid) {
        setFieldFeedback(priceInput, priceError, 'error', priceCheck.message);
      } else if (priceCheck.normalized) {
        setFieldFeedback(priceInput, priceError, 'warning', priceCheck.message);
      } else {
        setFieldFeedback(priceInput, priceError, 'success', '');
      }

      if (!tierCheck.valid) {
        setFieldFeedback(tierSelect, tierError, 'error', tierCheck.message);
      } else {
        setFieldFeedback(tierSelect, tierError, 'neutral', '');
      }

      const errors = [];
      if (!gamesCheck.valid) errors.push(gamesCheck.message);
      if (!priceCheck.valid) errors.push(priceCheck.message);
      if (!tierCheck.valid) errors.push(tierCheck.message);

      if (errors.length > 0) {
        renderInvalidState(errors);
        return;
      }

      const result = calculateSteamBudget({
        gamesCount: gamesCheck.value,
        avgPrice: priceCheck.value,
        tierKey: tierCheck.key,
        extraDiscountPct: extraDiscountPct,
        useAlerts: Boolean(alertsCheckbox && alertsCheckbox.checked),
        includeDlc: Boolean(dlcCheckbox && dlcCheckbox.checked),
        includeCommission: Boolean(commissionCheckbox && commissionCheckbox.checked)
      });

      if (!result.ok) {
        renderInvalidState(['Не вдалося виконати розрахунок. Перевірте параметри.']);
        return;
      }

      renderValidState(result);
    }

    /**
     * Синхронізація округленого дробового значення у поле при втраті фокусу (blur)
     */
    function normalizeFieldOnBlur(inputEl, min, max) {
      if (!inputEl) return;
      if (inputEl.validity && inputEl.validity.badInput) return;
      const raw = inputEl.value.trim();
      if (!STRICT_NUMBER_REGEX.test(raw)) return;
      const parsed = parseFloat(raw.replace(',', '.'));
      if (Number.isFinite(parsed) && parsed >= min && parsed <= max && !Number.isInteger(parsed)) {
        inputEl.value = String(Math.round(parsed));
        recalculate();
      }
    }

    function clearPresetHighlights() {
      presetButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', 'false');
        btn.classList.remove('border-brand', 'bg-brand/15', 'text-white');
        btn.classList.add('border-subtle', 'bg-surface', 'text-slate-300');
      });
    }

    /**
     * Застосування готового геймерського пресету
     */
    function applyPreset(presetKey) {
      if (!Object.prototype.hasOwnProperty.call(PRESETS, presetKey)) return;
      const preset = PRESETS[presetKey];

      gamesInput.value = String(preset.gamesCount);
      priceInput.value = String(preset.avgPrice);
      tierSelect.value = preset.saleTier;
      if (extraRange) extraRange.value = String(preset.extraDiscount);
      if (alertsCheckbox) alertsCheckbox.checked = preset.useAlerts;
      if (dlcCheckbox) dlcCheckbox.checked = preset.includeDlc;
      if (commissionCheckbox) commissionCheckbox.checked = preset.includeCommission;

      presetButtons.forEach((btn) => {
        const isActive = btn.getAttribute('data-calc-preset') === presetKey;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.classList.toggle('border-brand', isActive);
        btn.classList.toggle('bg-brand/15', isActive);
        btn.classList.toggle('text-white', isActive);
        btn.classList.toggle('border-subtle', !isActive);
        btn.classList.toggle('bg-surface', !isActive);
        btn.classList.toggle('text-slate-300', !isActive);
      });

      recalculate();
    }

    /**
     * Копіювання плану бюджету з захистом від Double-Clicking
     */
    function handleCopySummary() {
      if (isCopyLocked || !lastValidResult) return;

      isCopyLocked = true;
      copySessionId += 1;
      const currentSession = copySessionId;
      updateCopyButtonState(true);

      const summaryText =
        `LootRadar — План бюджету Steam Sale:\n` +
        `• Стратегія: ${lastValidResult.tierLabel} (-${lastValidResult.effectiveDiscountPct}%)\n` +
        `• Ігор у списку: ${lastValidResult.gamesCount}\n` +
        `• Повна вартість без знижок: ${formatUAH(lastValidResult.fullTotal)}\n` +
        `• Фінальний бюджет: ${formatUAH(lastValidResult.finalTotal)}\n` +
        `• Чиста економія: ${formatUAH(lastValidResult.savingsAmount)}`;

      const setFeedbackLabel = (labelText) => {
        if (currentSession !== copySessionId || !lastValidResult) return;
        if (copyBtnLabel) copyBtnLabel.textContent = labelText;
        clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(() => {
          if (currentSession !== copySessionId) return;
          isCopyLocked = false;
          if (copyBtnLabel) copyBtnLabel.textContent = 'Скопіювати план бюджету';
          updateCopyButtonState(Boolean(lastValidResult));
        }, 1600);
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(summaryText)
          .then(() => setFeedbackLabel('План скопійовано ✓'))
          .catch(() => setFeedbackLabel('План сформовано ✓'));
      } else {
        setFeedbackLabel('План сформовано ✓');
      }
    }

    // ========================================================================
    // 4. Підключення слухачів подій (input / change / blur / click)
    // ========================================================================

    if (formEl) {
      formEl.addEventListener('submit', function (event) {
        event.preventDefault();
        recalculate();
      });
    }

    gamesInput.addEventListener('input', function () {
      clearPresetHighlights();
      recalculate();
    });
    gamesInput.addEventListener('blur', function () {
      normalizeFieldOnBlur(gamesInput, LIMITS.MIN_GAMES, LIMITS.MAX_GAMES);
    });

    priceInput.addEventListener('input', function () {
      clearPresetHighlights();
      recalculate();
    });
    priceInput.addEventListener('blur', function () {
      normalizeFieldOnBlur(priceInput, LIMITS.MIN_PRICE, LIMITS.MAX_PRICE);
    });

    tierSelect.addEventListener('change', function () {
      clearPresetHighlights();
      recalculate();
    });

    if (extraRange) {
      extraRange.addEventListener('input', function () {
        clearPresetHighlights();
        recalculate();
      });
      extraRange.addEventListener('change', function () {
        clearPresetHighlights();
        recalculate();
      });
    }

    [alertsCheckbox, dlcCheckbox, commissionCheckbox].forEach((checkbox) => {
      if (checkbox) {
        checkbox.addEventListener('change', function () {
          clearPresetHighlights();
          recalculate();
        });
      }
    });

    presetButtons.forEach((btn) => {
      btn.addEventListener('click', function () {
        applyPreset(btn.getAttribute('data-calc-preset'));
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', handleCopySummary);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyPreset('aaa');
      });
    }

    // Початковий рендер Happy Path стану
    applyPreset('aaa');
  }

  // Ініціалізація всіх екземплярів віджета на сторінці після завантаження DOM
  function initAllCalculators() {
    const containers = document.querySelectorAll('[data-lr-calculator]');
    containers.forEach((container) => initSavingsCalculator(container));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllCalculators);
  } else {
    initAllCalculators();
  }
})();
