/**
 * LootRadar — Головний SPA-контролер та динамічний роутер
 * Маршрути SPA (7 екранів):
 *   #/                  — Головна (Hero CTA, швидкий пошук, Найкраще зараз, Free Hub, переваги)
 *   #/deals             — Каталог знижок (416 ігор, мультикритеріальне ранжування, URL-sync, пресети)
 *   #/game/{id}         — Сторінка гри (sticky-ціна, 5-річний графік Chart.js, Fancybox, Обговорення + Heat-Score)
 *   #/calculator        — Планувальник бюджету Steam Sale (540 позицій JSON, 5-річна аналітика)
 *   #/wishlist          — Список бажаного (Auth-gated, фільтри, Sync Loading->Success)
 *   #/profile           — Профіль та Email-розсилка Double Opt-In (Auth-gated, улюблені жанри, історія голосів)
 *   #/feedback          — Форма зворотного зв'язку з RegEx-валідацією
 */
(function () {
  'use strict';

  const PAGE_SIZE = 24;
  let currentRoute = { name: 'home', param: null, query: {} };
  let pendingAuthRoute = null;
  let pendingWishlistGameId = null;
  let visibleFeedCount = PAGE_SIZE;
  let bestDealsSwiper = null;
  let priceHistoryChart = null;
  let activeChartRange = 'all';
  let countdownInterval = null;
  let typedInitialized = false;
  let wishlistFilter = 'all';
  let wishlistSort = 'added';
  let activeGlobalSearchIdx = -1;
  let currentGlobalSuggestions = [];

  // Fallback SVG-постер на випадок недоступності Steam CDN
  const COVER_FALLBACK_SVG =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 215"><rect width="460" height="215" fill="#1a1d24"/><circle cx="230" cy="107" r="46" fill="none" stroke="#00c853" stroke-width="2" stroke-opacity="0.45"/><circle cx="230" cy="107" r="24" fill="none" stroke="#00c853" stroke-width="2"/><text x="230" y="180" fill="#94a3b8" font-family="sans-serif" font-size="14" text-anchor="middle">LootRadar Steam Cover</text></svg>'
    );

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatUAH(val) {
    if (val === 0) return '0 ₴';
    const n = Math.round(Number(val) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₴';
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function formatCountdown(isoUntil) {
    const diff = new Date(isoUntil).getTime() - Date.now();
    if (!Number.isFinite(diff) || diff <= 0) return 'Завершується';
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    const pad = function (v) { return String(v).padStart(2, '0'); };
    return (days > 0 ? days + 'д ' : '') + pad(hrs) + ':' + pad(mins) + ':' + pad(secs);
  }

  function downloadICS(game) {
    if (!game || !game.freeUntil) return;
    const end = new Date(game.freeUntil);
    const start = new Date(end.getTime() - 3600000);
    const fmt = function (d) {
      return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//LootRadar//Steam Free Giveaway//UK',
      'BEGIN:VEVENT',
      'UID:' + game.id + '-free@lootradar',
      'DTSTAMP:' + fmt(new Date()),
      'DTSTART:' + fmt(start),
      'DTEND:' + fmt(end),
      'SUMMARY:Забрати безкоштовно: ' + game.title + ' (Steam)',
      'DESCRIPTION:Дедлайн 100% роздачі на Steam. Посилання: ' + game.steamUrl,
      'URL:' + game.steamUrl,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lootradar-free-' + game.id + '.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function showToast(message) {
    let toast = document.getElementById('lr-global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'lr-global-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.className = 'fixed bottom-20 lg:bottom-6 right-4 z-[120] max-w-sm px-4 py-3 rounded-xl bg-surface border border-brand text-ink text-xs sm:text-sm font-semibold shadow-2xl transition-all duration-200';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.remove('opacity-0', 'pointer-events-none');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      toast.classList.add('opacity-0', 'pointer-events-none');
    }, 3000);
  }

  // ==========================================================================
  // 1. РОУТИНГ SPA (Парсинг Hash + Query Params)
  // ==========================================================================

  function parseHashRoute() {
    const rawHash = (window.location.hash || '#/').replace(/^#/, '');
    const qIdx = rawHash.indexOf('?');
    const pathPart = (qIdx >= 0 ? rawHash.slice(0, qIdx) : rawHash).replace(/\/+$/, '') || '/';
    const queryStr = qIdx >= 0 ? rawHash.slice(qIdx + 1) : '';
    const params = {};
    if (queryStr) {
      new URLSearchParams(queryStr).forEach(function (v, k) {
        params[k] = v;
      });
    }

    if (pathPart === '/deals') {
      return { name: 'deals', param: null, query: params };
    }
    if (pathPart === '/' || pathPart === '' || pathPart === '/home') {
      // Зворотна сумісність для старих посилань із фільтрами #/?genre=... або #/?q=...
      if (Object.keys(params).length > 0) {
        return { name: 'deals', param: null, query: params };
      }
      return { name: 'home', param: null, query: params };
    }
    if (pathPart.indexOf('/game/') === 0) {
      const rest = pathPart.slice(6);
      const parts = rest.split('#');
      return { name: 'game', param: decodeURIComponent(parts[0]), anchor: parts[1] || null, query: params };
    }
    if (pathPart === '/calculator') return { name: 'calculator', param: null, query: params };
    if (pathPart === '/wishlist') return { name: 'wishlist', param: null, query: params };
    if (pathPart === '/profile') return { name: 'profile', param: null, query: params };
    if (pathPart === '/feedback') return { name: 'feedback', param: null, query: params };
    return { name: 'home', param: null, query: params };
  }

  function navigateTo(hash) {
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  function scrollToHomeSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const header = document.querySelector('header');
    const headerH = header ? header.offsetHeight : 64;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerH - 12);
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function updateNavHighlights(routeName) {
    document.querySelectorAll('[data-nav-route]').forEach(function (link) {
      const active = link.getAttribute('data-nav-route') === routeName;
      link.classList.toggle('bg-brand/15', active);
      link.classList.toggle('text-brand', active);
      link.classList.toggle('text-muted', !active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    document.querySelectorAll('[data-nav-icon-route]').forEach(function (link) {
      const active = link.getAttribute('data-nav-icon-route') === routeName;
      link.classList.toggle('border-brand', active);
      link.classList.toggle('border-subtle', !active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    document.querySelectorAll('[data-bottom-route]').forEach(function (link) {
      const active = link.getAttribute('data-bottom-route') === routeName;
      link.classList.toggle('text-brand', active);
      link.classList.toggle('text-muted', !active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function handleRouteChange() {
    currentRoute = parseHashRoute();
    const views = {
      home: document.getElementById('view-home'),
      deals: document.getElementById('view-deals'),
      game: document.getElementById('view-game'),
      calculator: document.getElementById('view-calculator'),
      wishlist: document.getElementById('view-wishlist'),
      profile: document.getElementById('view-profile'),
      feedback: document.getElementById('view-feedback')
    };

    Object.keys(views).forEach(function (key) {
      if (!views[key]) return;
      views[key].classList.toggle('hidden', key !== currentRoute.name);
    });

    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav) mobileNav.classList.add('hidden');

    updateNavHighlights(currentRoute.name);

    if (currentRoute.name === 'home') {
      document.title = 'Знижки Steam та історія цін — шукай чесні акції на LootRadar';
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (currentRoute.name === 'deals') {
      document.title = 'Каталог знижок Steam — LootRadar';
      applyQueryToFilterForm(currentRoute.query);
      if (window.LootRadar && window.LootRadar.data.isReady()) {
        renderHomeFeed();
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (currentRoute.name === 'game') {
      renderGameDetailPage(currentRoute.param);
      if (currentRoute.query.scroll === 'discussion') {
        setTimeout(function () {
          const disc = document.getElementById('discussion');
          if (disc) disc.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (currentRoute.name === 'calculator') {
      document.title = 'Калькулятор бюджету Steam Sale — LootRadar';
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (currentRoute.name === 'wishlist') {
      document.title = 'Мій Список бажаного — LootRadar';
      renderWishlistPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (currentRoute.name === 'profile') {
      document.title = 'Мій профіль та алерти — LootRadar';
      renderProfilePage();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (currentRoute.name === 'feedback') {
      document.title = "Зворотний зв'язок — LootRadar";
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  // ==========================================================================
  // 2. ХЕДЕР: ПОШУК AUTOCOMPLETE, СПОВІЩЕННЯ, АВТОРИЗАЦІЯ, WISHLIST BADGE
  // ==========================================================================

  function syncHeaderUI() {
    if (!window.LootRadar) return;
    const isAuth = window.LootRadar.auth.isLoggedIn();
    const wlCnt = isAuth ? window.LootRadar.wishlist.getCount() : 0;
    const badge = document.getElementById('header-wishlist-count');
    if (badge) {
      const hideBadge = !isAuth || wlCnt === 0;
      badge.textContent = String(wlCnt);
      badge.classList.toggle('hidden', hideBadge);
      badge.classList.toggle('flex', !hideBadge);
    }

    const authBox = document.getElementById('header-auth-container');
    if (authBox) {
      if (window.LootRadar.auth.isLoggedIn()) {
        const user = window.LootRadar.auth.getUser();
        authBox.innerHTML =
          '<div class="relative group">' +
            '<a href="#/profile" class="inline-flex items-center gap-2 h-10 px-2.5 bg-surface border border-brand/50 hover:border-brand rounded-lg transition-colors" aria-label="Профіль ' + escapeHtml(user.personaName) + '">' +
              '<span class="w-6 h-6 rounded-md bg-brand/15 border border-brand/40 flex items-center justify-center shrink-0" aria-hidden="true">' +
                '<img src="assets/icons/icon_profile.svg" data-theme-src-dark="assets/icons/icon_profile.svg" data-theme-src-light="assets/icons/icon_profile-light.svg" alt="" width="16" height="16" class="w-4 h-4">' +
              '</span>' +
              '<span class="text-xs font-bold text-ink max-w-[105px] truncate hidden md:inline">' + escapeHtml(user.personaName) + '</span>' +
              '<i class="fa-solid fa-chevron-down text-[10px] text-muted" aria-hidden="true"></i>' +
            '</a>' +
            '<div class="absolute right-0 mt-1 w-48 py-1.5 bg-surface border border-subtle rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">' +
              '<a href="#/profile" class="flex items-center gap-2 px-3 py-2 text-xs text-ink hover:bg-surface-hover hover:text-brand"><i class="fa-solid fa-user text-brand"></i> Профіль та алерти</a>' +
              '<a href="#/wishlist" class="flex items-center gap-2 px-3 py-2 text-xs text-ink hover:bg-surface-hover hover:text-brand"><i class="fa-solid fa-heart text-brand"></i> Мій Wishlist</a>' +
              '<button type="button" onclick="window.handleLogoutSite()" class="w-full text-left flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-surface-hover border-t border-subtle"><i class="fa-solid fa-right-from-bracket"></i> Вийти</button>' +
            '</div>' +
          '</div>';
        if (window.LootRadarTheme && window.LootRadarTheme.applyThemeImages) {
          window.LootRadarTheme.applyThemeImages();
        }
      } else {
        authBox.innerHTML =
          '<button type="button" onclick="window.openSteamLoginModal()" class="inline-flex items-center justify-center h-10 px-3.5 text-xs sm:text-sm font-bold text-onbrand bg-brand hover:bg-brand-hover active:bg-brand-active rounded-lg transition-all shadow-sm gap-2 whitespace-nowrap">' +
            '<i class="fa-brands fa-steam text-sm" aria-hidden="true"></i>' +
            '<span>Увійти<span class="hidden xl:inline"> через Steam</span></span>' +
          '</button>';
      }
    }

    const mobAuth = document.getElementById('mobile-auth-slot');
    if (mobAuth) {
      if (window.LootRadar.auth.isLoggedIn()) {
        const user = window.LootRadar.auth.getUser();
        mobAuth.innerHTML =
          '<div class="flex items-center gap-2">' +
            '<a href="#/profile" class="flex-1 min-h-[44px] px-3 rounded-lg bg-surface border border-brand/50 text-ink flex items-center gap-2 truncate">' +
              '<i class="fa-brands fa-steam text-brand shrink-0" aria-hidden="true"></i>' +
              '<span class="truncate">' + escapeHtml(user.personaName) + '</span>' +
            '</a>' +
            '<button type="button" onclick="window.handleLogoutSite()" class="min-h-[44px] px-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 font-bold text-xs shrink-0">Вийти</button>' +
          '</div>';
      } else {
        mobAuth.innerHTML =
          '<button type="button" onclick="window.openSteamLoginModal()" class="w-full min-h-[44px] px-3 rounded-lg bg-brand hover:bg-brand-hover text-onbrand font-bold flex items-center justify-center gap-2 select-none">' +
            '<i class="fa-brands fa-steam" aria-hidden="true"></i> Увійти через Steam' +
          '</button>';
      }
    }
  }

  function initGlobalSearch() {
    const input = document.getElementById('global-search');
    const dropdown = document.getElementById('global-search-dropdown');
    const form = document.getElementById('global-search-form');
    const mobileForm = document.getElementById('mobile-search-form');
    const mobileInput = document.getElementById('mobile-global-search');

    function closeDropdown() {
      if (!dropdown || !input) return;
      dropdown.classList.add('hidden');
      dropdown.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      activeGlobalSearchIdx = -1;
      currentGlobalSuggestions = [];
    }

    function searchItems(q) {
      const needle = String(q || '').trim().toLowerCase();
      if (!needle || !window.LootRadar.data.isReady()) return [];
      const games = window.LootRadar.data.getGamesOnly();
      const matched = games.filter(function (g) {
        if (g.title.toLowerCase().indexOf(needle) !== -1) return true;
        if (g.genre.toLowerCase().indexOf(needle) !== -1) return true;
        if (g.developer.toLowerCase().indexOf(needle) !== -1) return true;
        return (g.aliases || []).some(function (al) { return al.toLowerCase().indexOf(needle) !== -1; });
      });
      matched.sort(function (a, b) {
        const aStarts = a.title.toLowerCase().indexOf(needle) === 0 ? 1 : 0;
        const bStarts = b.title.toLowerCase().indexOf(needle) === 0 ? 1 : 0;
        if (bStarts !== aStarts) return bStarts - aStarts;
        return b.reviewCount - a.reviewCount;
      });
      return matched.slice(0, 7);
    }

    if (input && dropdown) {
      input.addEventListener('input', function () {
        const q = input.value.trim();
        if (q.length < 1) {
          closeDropdown();
          return;
        }
        const matches = searchItems(q);
        currentGlobalSuggestions = matches;
        activeGlobalSearchIdx = -1;

        if (matches.length === 0) {
          dropdown.innerHTML = '<li class="px-4 py-3 text-xs text-muted">Ігор за запитом «' + escapeHtml(q) + '» не знайдено.</li>';
          dropdown.classList.remove('hidden');
          input.setAttribute('aria-expanded', 'true');
          return;
        }

        dropdown.innerHTML = matches.map(function (g, idx) {
          const priceStr = g.isFree ? 'FREE' : formatUAH(g.currentPrice);
          return (
            '<li role="option" data-gs-idx="' + idx + '" class="hover:bg-surface-hover transition-colors">' +
              '<a href="#/game/' + encodeURIComponent(g.id) + '" class="flex items-center gap-3 px-3 py-2.5">' +
                '<img src="' + escapeHtml(g.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="" width="56" height="26" class="w-14 h-7 rounded object-cover border border-subtle shrink-0" loading="lazy">' +
                '<div class="min-w-0 flex-1">' +
                  '<div class="text-xs font-bold text-ink truncate">' + escapeHtml(g.title) + '</div>' +
                  '<div class="text-[10px] text-muted truncate">' + escapeHtml(g.genre) + (g.isHistoricalLow ? ' · Historical Low' : '') + '</div>' +
                '</div>' +
                '<div class="text-right shrink-0">' +
                  '<span class="block text-xs font-extrabold text-brand">' + priceStr + '</span>' +
                  '<span class="block text-[10px] text-muted">-' + g.discountPct + '%</span>' +
                '</div>' +
              '</a>' +
            '</li>'
          );
        }).join('');
        dropdown.classList.remove('hidden');
        input.setAttribute('aria-expanded', 'true');
      });

      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') {
          closeDropdown();
          return;
        }
        if (ev.key === 'ArrowDown' && currentGlobalSuggestions.length > 0) {
          ev.preventDefault();
          activeGlobalSearchIdx = (activeGlobalSearchIdx + 1) % currentGlobalSuggestions.length;
          dropdown.querySelectorAll('[data-gs-idx]').forEach(function (li, i) {
            li.classList.toggle('bg-surface-hover', i === activeGlobalSearchIdx);
          });
        } else if (ev.key === 'ArrowUp' && currentGlobalSuggestions.length > 0) {
          ev.preventDefault();
          activeGlobalSearchIdx = activeGlobalSearchIdx <= 0 ? currentGlobalSuggestions.length - 1 : activeGlobalSearchIdx - 1;
          dropdown.querySelectorAll('[data-gs-idx]').forEach(function (li, i) {
            li.classList.toggle('bg-surface-hover', i === activeGlobalSearchIdx);
          });
        } else if (ev.key === 'Enter' && activeGlobalSearchIdx >= 0 && currentGlobalSuggestions[activeGlobalSearchIdx]) {
          ev.preventDefault();
          const chosen = currentGlobalSuggestions[activeGlobalSearchIdx];
          closeDropdown();
          input.value = '';
          navigateTo('#/game/' + encodeURIComponent(chosen.id));
        }
      });

      dropdown.addEventListener('click', function () {
        setTimeout(function () {
          closeDropdown();
          input.value = '';
        }, 50);
      });

      document.addEventListener('click', function (ev) {
        if (!input.contains(ev.target) && !dropdown.contains(ev.target)) {
          closeDropdown();
        }
      });
    }

    function submitSearchQuery(q) {
      closeDropdown();
      const trimmed = String(q || '').trim();
      navigateTo(trimmed ? '#/deals?q=' + encodeURIComponent(trimmed) : '#/deals');
    }

    if (form && input) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        submitSearchQuery(input.value);
      });
    }
    if (mobileForm && mobileInput) {
      mobileForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        submitSearchQuery(mobileInput.value);
      });
    }
  }

  // ==========================================================================
  // 3. СТОРІНКА 1: ГОЛОВНА (01_Home — Фільтри, Swiper, Free Hub, Стрічка)
  // ==========================================================================

  function populateGenreSelect() {
    const sel = document.getElementById('filter-genre');
    if (!sel || !window.LootRadar.data.isReady()) return;
    const current = sel.value;
    const genres = window.LootRadar.data.getGenres();
    sel.innerHTML = '<option value="">Усі жанри</option>' +
      genres.map(function (g) {
        return '<option value="' + escapeHtml(g) + '">' + escapeHtml(g) + '</option>';
      }).join('');
    if (current) sel.value = current;
  }

  function updateHeroMetrics() {
    const stats = window.LootRadar.data.getStats();
    const gamesCount = window.LootRadar.data.getGamesOnly().length;
    const totalEl = document.getElementById('metric-total-deals');
    const hlEl = document.getElementById('metric-hl-count');
    const freeEl = document.getElementById('metric-free-count');
    const ctaCountEl = document.getElementById('hero-cta-count');
    if (totalEl) totalEl.textContent = String(stats.totalItems);
    if (hlEl) hlEl.textContent = String(stats.historicalLowCount);
    if (freeEl) freeEl.textContent = String(stats.freeCount);
    if (ctaCountEl) ctaCountEl.textContent = String(gamesCount);
  }

  function getSavedRankMode() {
    try {
      const v = localStorage.getItem('lootradar_rank_mode');
      if (v === 'value' || v === 'community' || v === 'balanced') return v;
    } catch (e) {}
    return 'balanced';
  }

  function getFilterStateFromForm() {
    const typeEl = document.querySelector('input[name="filter_type"]:checked');
    const rankEl = document.querySelector('input[name="rank_mode"]:checked');
    const genreEl = document.getElementById('filter-genre');
    const platformEl = document.getElementById('filter-platform');
    const minDiscEl = document.getElementById('filter-min-discount');
    const sortEl = document.getElementById('filter-sort');
    const sliderEl = document.getElementById('price-slider');
    return {
      type: typeEl ? typeEl.value : 'all',
      rankMode: rankEl ? rankEl.value : getSavedRankMode(),
      genre: genreEl ? genreEl.value : '',
      platform: platformEl ? platformEl.value : '',
      minDiscount: minDiscEl ? Number(minDiscEl.value) || 0 : 0,
      sort: sortEl ? sortEl.value : 'popular',
      maxPrice: sliderEl ? Number(sliderEl.value) : 2000,
      q: (currentRoute.query && currentRoute.query.q) ? currentRoute.query.q : ''
    };
  }

  /**
   * Нормалізоване 0–100 багатокритеріальне ранжування (GG.deals Value vs HotUKDeals Community):
   * - valueScore (0–100): глибина знижки + 5-річний Historical Low + Free - штраф за фейкову знижку
   * - communityScore (0–100): Heat-Score спільноти + рейтинг Steam + логарифмічна довіра за числом відгуків
   */
  function computeDealScore(game, rankMode, favGenres) {
    const heat = window.LootRadar.community.getHeatScore(game);
    const hlPrice = game.historicalLow && Number.isFinite(game.historicalLow.price) ? game.historicalLow.price : 0;
    const nearHl = !game.isHistoricalLow && hlPrice > 0 && game.currentPrice <= hlPrice * 1.12;

    const rawValue =
      Math.min(100, Number(game.discountPct) || 0) * 0.50 +
      (game.isHistoricalLow ? 28 : (nearHl ? 16 : 0)) +
      (game.isFree ? 40 : 0) -
      (game.fakeDiscountFlag ? 45 : 0);
    const valueScore = Math.max(0, Math.min(100, rawValue));

    const logConfidence = Math.min(1, Math.log10(Math.max(10, Number(game.reviewCount) || 10)) / 6) * 15;
    const rawCommunity =
      (Number(heat.worthPct) || 50) * 0.55 +
      (Number(game.steamRating) || 70) * 0.30 +
      logConfidence;
    const communityScore = Math.max(0, Math.min(100, rawCommunity));

    const favBonus = (favGenres || []).some(function (fg) {
      return game.genre.toLowerCase().indexOf(fg.toLowerCase()) !== -1;
    }) ? 6 : 0;

    if (rankMode === 'value') return valueScore * 0.85 + communityScore * 0.15 + favBonus;
    if (rankMode === 'community') return valueScore * 0.15 + communityScore * 0.85 + favBonus;
    return valueScore * 0.50 + communityScore * 0.50 + favBonus;
  }

  function updatePriceSliderVisual(sliderEl) {
    const sl = sliderEl || document.getElementById('price-slider');
    const outEl = document.getElementById('price-output');
    if (!sl) return;
    const min = Number(sl.min) || 0;
    const max = Number(sl.max) || 2000;
    const val = Math.min(max, Math.max(min, Number(sl.value) || 0));
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 100;
    sl.style.setProperty('--range-pct', pct.toFixed(2) + '%');
    if (outEl) outEl.textContent = val === 0 ? '0 ₴ (Free)' : formatUAH(val);
  }

  function applyQueryToFilterForm(q) {
    const query = q || {};
    const typeVal = query.type || 'all';
    const radio = document.querySelector('input[name="filter_type"][value="' + CSS.escape(typeVal) + '"]');
    if (radio) radio.checked = true;

    const rankVal = query.rank || getSavedRankMode();
    const rankRadio = document.querySelector('input[name="rank_mode"][value="' + CSS.escape(rankVal) + '"]');
    if (rankRadio) rankRadio.checked = true;

    const genreEl = document.getElementById('filter-genre');
    if (genreEl) genreEl.value = query.genre != null ? query.genre : '';
    const platEl = document.getElementById('filter-platform');
    if (platEl) platEl.value = query.platform != null ? query.platform : '';
    const discEl = document.getElementById('filter-min-discount');
    if (discEl) discEl.value = query.minDiscount != null ? String(query.minDiscount) : '0';
    const sortEl = document.getElementById('filter-sort');
    if (sortEl) sortEl.value = query.sort != null ? query.sort : 'popular';
    const sliderEl = document.getElementById('price-slider');
    if (sliderEl) {
      sliderEl.value = query.maxPrice != null ? String(query.maxPrice) : '2000';
      updatePriceSliderVisual(sliderEl);
    }
  }

  function syncFiltersToUrl(filters) {
    if (currentRoute.name !== 'deals') return;
    const params = new URLSearchParams();
    if (filters.type && filters.type !== 'all') params.set('type', filters.type);
    if (filters.rankMode && filters.rankMode !== 'balanced') params.set('rank', filters.rankMode);
    if (filters.genre) params.set('genre', filters.genre);
    if (filters.platform) params.set('platform', filters.platform);
    if (filters.minDiscount > 0) params.set('minDiscount', String(filters.minDiscount));
    if (filters.sort && filters.sort !== 'popular') params.set('sort', filters.sort);
    if (filters.maxPrice < 2000) params.set('maxPrice', String(filters.maxPrice));
    if (filters.q) params.set('q', filters.q);
    const qs = params.toString();
    const nextHash = qs ? '#/deals?' + qs : '#/deals';
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash);
      currentRoute.query = Object.fromEntries(params.entries());
    }
  }

  function renderSavedPresets() {
    const bar = document.getElementById('saved-presets-bar');
    if (!bar) return;
    const presets = window.LootRadar.presets.getAll();
    bar.innerHTML = presets.map(function (p) {
      return (
        '<span class="inline-flex items-center rounded-lg bg-surface border border-subtle overflow-hidden">' +
          '<button type="button" data-apply-preset="' + escapeHtml(p.id) + '" class="min-h-[34px] px-3 py-1 text-xs font-semibold text-ink hover:text-brand hover:bg-surface-hover transition-colors">' +
            '<i class="fa-solid fa-bookmark text-brand mr-1.5 text-[10px]" aria-hidden="true"></i>' + escapeHtml(p.name) +
          '</button>' +
          '<button type="button" data-del-preset="' + escapeHtml(p.id) + '" class="min-w-[34px] min-h-[34px] flex items-center justify-center text-xs text-muted hover:text-red-500 border-l border-subtle" aria-label="Видалити пресет ' + escapeHtml(p.name) + '">×</button>' +
        '</span>'
      );
    }).join('');
  }

  function syncAllWishlistButtons() {
    if (!window.LootRadar || !window.LootRadar.wishlist) return;
    document.querySelectorAll('[data-wl-toggle]').forEach(function (btn) {
      const id = btn.getAttribute('data-wl-toggle');
      const style = btn.getAttribute('data-wl-style') || 'row';
      const inWl = window.LootRadar.wishlist.has(id);
      btn.setAttribute('aria-pressed', String(inWl));
      if (style === 'card') {
        btn.className = 'absolute top-2 left-2 w-10 h-10 rounded-xl border flex items-center justify-center transition-colors select-none ' +
          (inWl ? 'bg-brand text-onbrand border-brand' : 'bg-surface/90 text-ink border-subtle hover:border-brand');
      } else if (style === 'detail') {
        btn.className = 'min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors ' +
          (inWl ? 'bg-brand/15 border-brand text-brand' : 'bg-surface-dark border-subtle text-ink hover:border-brand');
        const labelSpan = btn.querySelector('span');
        if (labelSpan) labelSpan.textContent = inWl ? 'У бажаному' : '+ В Обране';
      } else {
        btn.className = 'w-9 h-9 md:w-10 md:h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors select-none ' +
          (inWl ? 'bg-brand text-onbrand border-brand' : 'bg-surface-dark text-muted hover:text-brand border-subtle hover:border-brand');
      }
    });
  }

  function renderBestDealsCarousel() {
    const wrapper = document.getElementById('best-deals-wrapper');
    if (!wrapper || !window.LootRadar.data.isReady()) return;

    // Безпечно знищуємо попередній Swiper ДО оновлення DOM, щоб уникнути спалаху слайду на 100% ширини
    if (bestDealsSwiper && !bestDealsSwiper.destroyed) {
      bestDealsSwiper.destroy(true, true);
      bestDealsSwiper = null;
    }

    const topIds = ['cyberpunk', 'witcher3', 'baldursgate3', 'stalker2', 'eldenring', 'hollowknight', 'rdr2', 'hades', 'clair-obscur-33', 'doometernal', 'hogwarts', 'portal2'];
    const bestGames = topIds
      .map(function (id) { return window.LootRadar.data.getById(id); })
      .filter(Boolean);

    wrapper.innerHTML = bestGames.map(function (g, idx) {
      const inWl = window.LootRadar.wishlist.has(g.id);
      const heat = window.LootRadar.community.getHeatScore(g);
      const imgLoading = idx === 0 ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"';
      return (
        '<article class="swiper-slide group flex flex-col bg-surface border border-subtle hover:border-brand/60 rounded-2xl overflow-hidden transition-all shadow-sm">' +
          '<div class="relative aspect-[460/215] overflow-hidden isolate bg-surface-dark">' +
            '<a href="#/game/' + encodeURIComponent(g.id) + '" class="block w-full h-full">' +
              '<img src="' + escapeHtml(g.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="' + escapeHtml(g.title) + '" width="460" height="215" ' + imgLoading + ' class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">' +
            '</a>' +
            '<button type="button" data-wl-toggle="' + escapeHtml(g.id) + '" data-wl-style="card" aria-pressed="' + String(inWl) + '" class="absolute top-2 left-2 w-10 h-10 rounded-xl border flex items-center justify-center transition-colors select-none ' + (inWl ? 'bg-brand text-onbrand border-brand' : 'bg-surface/90 text-ink border-subtle hover:border-brand') + '" aria-label="Додати ' + escapeHtml(g.title) + ' у список бажаного">' +
              '<i class="fa-solid fa-heart text-xs" aria-hidden="true"></i>' +
            '</button>' +
            '<span class="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-brand text-onbrand">-' + g.discountPct + '%</span>' +
          '</div>' +
          '<div class="p-3 flex flex-col flex-1 justify-between gap-2">' +
            '<div>' +
              '<div class="flex flex-wrap items-center justify-between gap-1 mb-1">' +
                '<div class="flex flex-wrap items-center gap-1">' +
                  (g.isHistoricalLow ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-brand/15 text-brand border border-brand/30">Historical Low</span>' : '') +
                  '<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-surface-dark text-muted border border-subtle">Deck: ' + escapeHtml(g.steamDeck) + '</span>' +
                '</div>' +
                '<a href="#/game/' + encodeURIComponent(g.id) + '?scroll=discussion" class="text-[11px] font-bold text-brand hover:underline shrink-0" title="Оцінка спільноти Heat-Score">👍 ' + heat.worthPct + '%</a>' +
              '</div>' +
              '<h3 class="text-sm font-bold text-ink group-hover:text-brand transition-colors line-clamp-1">' +
                '<a href="#/game/' + encodeURIComponent(g.id) + '">' + escapeHtml(g.title) + '</a>' +
              '</h3>' +
              '<p class="text-[11px] text-muted mt-0.5 truncate">' + escapeHtml(g.developer) + ' · ★ ' + g.steamRating + '%</p>' +
            '</div>' +
            '<div class="pt-2 border-t border-subtle flex items-center justify-between gap-2">' +
              '<div class="flex items-baseline gap-1.5 min-w-0">' +
                '<strong class="text-base font-extrabold text-ink tabular-nums">' + formatUAH(g.currentPrice) + '</strong>' +
                '<del class="text-[11px] text-muted tabular-nums truncate">' + formatUAH(g.basePrice) + '</del>' +
              '</div>' +
              '<a href="#/game/' + encodeURIComponent(g.id) + '" class="min-h-[36px] inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs transition-colors shrink-0">До гри <i class="fa-solid fa-arrow-right text-[10px]" aria-hidden="true"></i></a>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    if (typeof Swiper !== 'undefined') {
      const mountSwiper = function () {
        if (bestDealsSwiper && !bestDealsSwiper.destroyed) {
          bestDealsSwiper.destroy(true, true);
        }
        bestDealsSwiper = new Swiper('.best-deals-swiper', {
          loop: false,
          speed: 400,
          spaceBetween: 16,
          grabCursor: true,
          pagination: { el: '.best-deals-pagination', clickable: true },
          navigation: { nextEl: '.best-deals-next', prevEl: '.best-deals-prev' },
          breakpoints: {
            320: { slidesPerView: 1.18, centeredSlides: true, spaceBetween: 12 },
            640: { slidesPerView: 2, centeredSlides: false, spaceBetween: 16 },
            1024: { slidesPerView: 4, centeredSlides: false, spaceBetween: 20 }
          }
        });
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(mountSwiper, { timeout: 600 });
      } else {
        setTimeout(mountSwiper, 150);
      }
    }
  }

  function renderFreeHub() {
    const grid = document.getElementById('free-hub-grid');
    if (!grid || !window.LootRadar.data.isReady()) return;
    const freeGames = window.LootRadar.data.getGamesOnly().filter(function (g) { return g.isFree; });

    grid.innerHTML = freeGames.map(function (g) {
      return (
        '<article class="group w-[270px] shrink-0 snap-start sm:w-auto flex flex-col justify-between bg-surface border border-brand/35 hover:border-brand rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">' +
          '<a href="#/game/' + encodeURIComponent(g.id) + '" class="relative block aspect-[460/215] overflow-hidden isolate bg-surface-dark">' +
            '<img src="' + escapeHtml(g.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="' + escapeHtml(g.title) + '" width="460" height="215" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">' +
            '<span class="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-brand text-onbrand">FREE -100%</span>' +
          '</a>' +
          '<div class="p-3 flex flex-col flex-1 justify-between gap-2">' +
            '<div>' +
              '<h3 class="text-sm font-bold text-ink group-hover:text-brand transition-colors line-clamp-1"><a href="#/game/' + encodeURIComponent(g.id) + '">' + escapeHtml(g.title) + '</a></h3>' +
              '<p class="text-[11px] text-muted mt-0.5 line-clamp-1">' + escapeHtml(g.freeNote || 'Обмежена безкоштовна роздача на Steam.') + '</p>' +
            '</div>' +
            '<div class="space-y-1.5">' +
              '<div class="flex items-center justify-between text-[11px] px-2.5 py-1 rounded-lg bg-surface-dark border border-subtle">' +
                '<span class="text-muted">До кінця:</span>' +
                '<time data-countdown="' + escapeHtml(g.freeUntil) + '" class="font-extrabold text-brand tabular-nums">' + formatCountdown(g.freeUntil) + '</time>' +
              '</div>' +
              '<div class="flex items-center gap-1.5">' +
                '<a href="' + escapeHtml(g.steamUrl) + '" target="_blank" rel="noopener noreferrer" class="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs transition-colors">Забрати</a>' +
                '<button type="button" data-download-ics="' + escapeHtml(g.id) + '" class="min-h-[36px] px-2.5 py-1 rounded-lg bg-surface-dark border border-subtle hover:border-brand hover:text-brand hover:bg-brand/10 text-ink text-xs font-bold transition-colors select-none" title="Завантажити нагадування .ics у календар">.ics</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = setInterval(function () {
      document.querySelectorAll('[data-countdown]').forEach(function (el) {
        el.textContent = formatCountdown(el.getAttribute('data-countdown'));
      });
    }, 1000);
  }

  function renderHomeFeed() {
    const feedEl = document.getElementById('main-deal-feed');
    const subtitleEl = document.getElementById('feed-subtitle');
    const emptyEl = document.getElementById('feed-empty-state');
    const pagWrap = document.getElementById('feed-pagination-wrap');
    const remEl = document.getElementById('load-more-remaining');
    const chipsEl = document.getElementById('active-filter-chips');
    const resetBtn = document.getElementById('reset-filters-btn');
    const persBanner = document.getElementById('personalized-feed-banner');
    const persText = document.getElementById('personalized-feed-text');
    if (!feedEl || !window.LootRadar.data.isReady()) return;

    const filters = getFilterStateFromForm();
    syncFiltersToUrl(filters);

    let list = window.LootRadar.data.getGamesOnly().slice();

    // Текстовий пошук
    if (filters.q) {
      const needle = filters.q.toLowerCase();
      list = list.filter(function (g) {
        return (
          g.title.toLowerCase().indexOf(needle) !== -1 ||
          g.genre.toLowerCase().indexOf(needle) !== -1 ||
          g.developer.toLowerCase().indexOf(needle) !== -1 ||
          (g.aliases || []).some(function (a) { return a.toLowerCase().indexOf(needle) !== -1; })
        );
      });
    }

    // Тип пропозиції
    if (filters.type === 'historical-low') list = list.filter(function (g) { return g.isHistoricalLow; });
    else if (filters.type === 'free') list = list.filter(function (g) { return g.isFree; });
    else if (filters.type === 'steam-deck') list = list.filter(function (g) { return g.steamDeck === 'Verified'; });
    else if (filters.type === 'ua-loc') list = list.filter(function (g) { return g.uaLoc; });

    // Жанр
    if (filters.genre) {
      const gLow = filters.genre.toLowerCase();
      list = list.filter(function (g) {
        return g.genre.toLowerCase().indexOf(gLow) !== -1 ||
          (g.tags || []).some(function (t) { return t.toLowerCase() === gLow; });
      });
    }

    // Платформа
    if (filters.platform) {
      list = list.filter(function (g) {
        return (g.platforms || []).indexOf(filters.platform) !== -1;
      });
    }

    // Мін. знижка
    if (filters.minDiscount > 0) {
      list = list.filter(function (g) { return g.discountPct >= filters.minDiscount; });
    }

    // Макс. ціна
    if (filters.maxPrice < 2000) {
      list = list.filter(function (g) { return g.currentPrice <= filters.maxPrice; });
    }

    // Персоналізація для авторизованого користувача (бонус за улюбленими жанрами)
    const isAuth = window.LootRadar.auth.isLoggedIn();
    const favGenres = isAuth ? (window.LootRadar.settings.get().favoriteGenres || []) : [];
    if (persBanner && persText) {
      if (isAuth && favGenres.length > 0 && filters.sort === 'popular') {
        persBanner.classList.remove('hidden');
        persBanner.classList.add('flex');
        persText.textContent = 'Персоналізовано для ' + window.LootRadar.auth.getUser().personaName + ' за жанрами: ' + favGenres.join(', ');
      } else {
        persBanner.classList.add('hidden');
        persBanner.classList.remove('flex');
      }
    }

    // Оновлення підказки формули пріоритету
    const rankHintEl = document.getElementById('rank-mode-hint');
    if (rankHintEl) {
      if (filters.rankMode === 'value') {
        rankHintEl.textContent = '85% ціна, знижка й 5р. мін. · 15% спільнота (фейки знижено)';
      } else if (filters.rankMode === 'community') {
        rankHintEl.textContent = '85% Heat-Score і рейтинг Steam · 15% ціна';
      } else {
        rankHintEl.textContent = '50% ціна й 5р. мін. · 50% Heat-Score і Steam';
      }
    }

    // Сортування (нормалізована багатокритеріальна формула з вибором пріоритету)
    const scoreCache = new Map();
    if (filters.sort === 'popular') {
      list.forEach(function (g) {
        scoreCache.set(g.id, computeDealScore(g, filters.rankMode, favGenres));
      });
    }
    list.sort(function (a, b) {
      if (filters.sort === 'discount') return b.discountPct - a.discountPct || a.currentPrice - b.currentPrice;
      if (filters.sort === 'price-asc') return a.currentPrice - b.currentPrice || b.discountPct - a.discountPct;
      if (filters.sort === 'rating') return b.steamRating - a.steamRating || b.reviewCount - a.reviewCount;
      if (filters.sort === 'heat') {
        return window.LootRadar.community.getHeatScore(b).worthPct - window.LootRadar.community.getHeatScore(a).worthPct;
      }
      const diff = (scoreCache.get(b.id) || 0) - (scoreCache.get(a.id) || 0);
      if (Math.abs(diff) > 0.001) return diff;
      return b.discountPct - a.discountPct;
    });

    // Активні чіпи фільтрів
    const chips = [];
    if (filters.q) chips.push({ label: 'Пошук: «' + filters.q + '»', clear: 'q' });
    if (filters.type !== 'all') chips.push({ label: 'Тип: ' + filters.type, clear: 'type' });
    if (filters.genre) chips.push({ label: 'Жанр: ' + filters.genre, clear: 'genre' });
    if (filters.platform) chips.push({ label: 'ОС: ' + filters.platform.toUpperCase(), clear: 'platform' });
    if (filters.minDiscount > 0) chips.push({ label: 'Знижка ≥ ' + filters.minDiscount + '%', clear: 'minDiscount' });
    if (filters.maxPrice < 2000) chips.push({ label: 'До ' + formatUAH(filters.maxPrice), clear: 'maxPrice' });

    if (chipsEl) {
      chipsEl.innerHTML = chips.map(function (c) {
        return '<button type="button" data-clear-chip="' + c.clear + '" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand/15 border border-brand/30 text-brand font-bold text-[11px]">' + escapeHtml(c.label) + ' <span aria-hidden="true">×</span></button>';
      }).join('');
    }
    if (resetBtn) resetBtn.classList.toggle('hidden', chips.length === 0);

    const matchCountEl = document.getElementById('filter-match-count');
    if (matchCountEl) matchCountEl.textContent = String(list.length);

    const mobileExtraCount =
      (filters.genre ? 1 : 0) +
      (filters.platform ? 1 : 0) +
      (filters.minDiscount > 0 ? 1 : 0) +
      (filters.maxPrice < 2000 ? 1 : 0) +
      (filters.sort && filters.sort !== 'popular' ? 1 : 0);
    const mobileBadge = document.getElementById('mobile-filters-badge');
    if (mobileBadge) {
      mobileBadge.textContent = String(mobileExtraCount);
      mobileBadge.classList.toggle('hidden', mobileExtraCount === 0);
    }

    const sliced = list.slice(0, visibleFeedCount);
    if (subtitleEl) {
      subtitleEl.textContent = 'Показано ' + sliced.length + ' із ' + list.length + ' знайдених ігор Steam (усього в JSON-базі: ' + window.LootRadar.data.getAll().length + ' позицій)';
    }

    if (list.length === 0) {
      feedEl.innerHTML = '';
      if (emptyEl) emptyEl.classList.remove('hidden');
      if (pagWrap) pagWrap.classList.add('hidden');
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');

    feedEl.innerHTML = sliced.map(function (g) {
      const inWl = window.LootRadar.wishlist.has(g.id);
      const heat = window.LootRadar.community.getHeatScore(g);
      const platIcons = (g.platforms || []).map(function (p) {
        if (p === 'win') return '<i class="fa-brands fa-windows" title="Windows" aria-hidden="true"></i>';
        if (p === 'mac') return '<i class="fa-brands fa-apple" title="macOS" aria-hidden="true"></i>';
        return '<i class="fa-brands fa-linux" title="Linux / SteamOS" aria-hidden="true"></i>';
      }).join(' ');

      const badgeHtml = g.isFree
        ? '<span class="px-2 py-0.5 rounded text-[11px] font-extrabold bg-brand text-onbrand whitespace-nowrap">FREE -100%</span>'
        : g.fakeDiscountFlag
          ? '<span class="px-2 py-0.5 rounded text-[11px] font-extrabold bg-red-500/15 text-red-500 dark:text-red-400 border border-red-500/30 whitespace-nowrap" title="' + escapeHtml(g.fakeDiscountNote) + '">⚠ Перевір ціну</span>'
          : g.isHistoricalLow
            ? '<span class="px-2 py-0.5 rounded text-[11px] font-extrabold bg-brand text-onbrand whitespace-nowrap">-' + g.discountPct + '% Min</span>'
            : '<span class="px-2 py-0.5 rounded text-[11px] font-extrabold bg-brand/15 text-brand border border-brand/30 whitespace-nowrap">-' + g.discountPct + '%</span>';

      return (
        '<li>' +
          '<article class="flex flex-col md:grid md:grid-cols-[96px_auto_1fr_auto_auto] md:items-center gap-2.5 md:gap-4 p-3 sm:px-5 rounded-2xl bg-surface border border-subtle hover:border-brand/50 hover:bg-surface-hover/70 transition-colors">' +
            '<div class="flex items-center gap-3 md:contents">' +
              '<a href="#/game/' + encodeURIComponent(g.id) + '" class="w-24 aspect-[460/215] md:h-12 md:order-1 rounded-lg overflow-hidden bg-surface-dark border border-subtle shrink-0 block">' +
                '<img src="' + escapeHtml(g.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="' + escapeHtml(g.title) + '" width="96" height="45" loading="lazy" decoding="async" class="w-full h-full object-cover">' +
              '</a>' +
              '<div class="min-w-0 flex-1 md:order-3">' +
                '<div class="flex items-center gap-1.5">' +
                  '<h3 class="text-sm sm:text-base font-bold text-ink hover:text-brand transition-colors truncate">' +
                    '<a href="#/game/' + encodeURIComponent(g.id) + '">' + escapeHtml(g.title) + '</a>' +
                  '</h3>' +
                  (g.uaLoc ? '<span class="px-1.5 py-0.5 rounded bg-brand/10 border border-brand/25 text-[10px] font-bold text-brand shrink-0">🇺🇦 UA</span>' : '') +
                '</div>' +
                '<div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-muted mt-0.5">' +
                  '<span class="truncate max-w-[130px] sm:max-w-none">' + escapeHtml(g.genre) + '</span>' +
                  '<span>★ ' + g.steamRating + '%</span>' +
                  '<span class="hidden sm:inline">Deck: ' + escapeHtml(g.steamDeck) + '</span>' +
                  '<span class="hidden sm:inline-flex items-center gap-1.5">' + platIcons + '</span>' +
                  '<a href="#/game/' + encodeURIComponent(g.id) + '?scroll=discussion" class="font-bold text-brand hover:underline">👍 ' + heat.worthPct + '%</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="flex items-center justify-between gap-2 pt-2 border-t border-subtle/60 md:border-0 md:pt-0 md:contents">' +
              '<div class="flex items-center gap-2 min-w-0 md:contents">' +
                '<div class="flex items-center gap-2 shrink-0 md:order-2">' + badgeHtml + '</div>' +
                '<div class="flex items-baseline gap-1.5 md:text-right shrink-0 tabular-nums md:order-4">' +
                  '<del class="text-[11px] sm:text-xs text-muted">' + formatUAH(g.basePrice) + '</del>' +
                  '<strong class="text-sm sm:text-lg font-extrabold text-ink">' + (g.isFree ? '<span class="sm:hidden">0 ₴</span><span class="hidden sm:inline">Безкоштовно</span>' : formatUAH(g.currentPrice)) + '</strong>' +
                '</div>' +
              '</div>' +
              '<div class="flex items-center gap-1.5 sm:gap-2 shrink-0 md:order-5">' +
                '<button type="button" data-wl-toggle="' + escapeHtml(g.id) + '" data-wl-style="row" aria-pressed="' + String(inWl) + '" class="w-9 h-9 md:w-10 md:h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors select-none ' + (inWl ? 'bg-brand text-onbrand border-brand' : 'bg-surface-dark text-muted hover:text-brand border-subtle hover:border-brand') + '" aria-label="Список бажаного для ' + escapeHtml(g.title) + '">' +
                  '<i class="fa-solid fa-heart text-xs" aria-hidden="true"></i>' +
                '</button>' +
                '<a href="#/game/' + encodeURIComponent(g.id) + '" class="min-h-[36px] md:min-h-[40px] inline-flex items-center justify-center px-3 md:px-4 py-1.5 md:py-2 rounded-xl bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs sm:text-sm transition-colors whitespace-nowrap">Дослідити</a>' +
              '</div>' +
            '</div>' +
          '</article>' +
        '</li>'
      );
    }).join('');

    if (pagWrap && remEl) {
      const remaining = list.length - sliced.length;
      pagWrap.classList.toggle('hidden', remaining <= 0);
      remEl.textContent = '(ще ' + remaining + ')';
    }
  }

  // ==========================================================================
  // 4. СТОРІНКА 2: СТОРІНКА ГРИ (#/game/{id} — Figma 02_Game, Chart.js + Discussions)
  // ==========================================================================

  let chartJsPromise = null;
  function ensureChartJsLoaded() {
    if (typeof Chart !== 'undefined') return Promise.resolve();
    if (chartJsPromise) return chartJsPromise;
    chartJsPromise = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js';
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { chartJsPromise = null; reject(new Error('Chart.js CDN load error')); };
      document.head.appendChild(s);
    });
    return chartJsPromise;
  }

  let fancyboxPromise = null;
  function ensureFancyboxLoaded() {
    if (typeof Fancybox !== 'undefined') return Promise.resolve();
    if (fancyboxPromise) return fancyboxPromise;
    fancyboxPromise = new Promise(function (resolve, reject) {
      if (!document.querySelector('link[data-fancybox-css]')) {
        const l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css';
        l.setAttribute('data-fancybox-css', '1');
        document.head.appendChild(l);
      }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js';
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { fancyboxPromise = null; reject(new Error('Fancybox CDN load error')); };
      document.head.appendChild(s);
    });
    return fancyboxPromise;
  }

  function renderPriceHistoryChart(game, rangeMode) {
    const canvas = document.getElementById('game-price-chart');
    if (!canvas) return;
    if (typeof Chart === 'undefined') {
      ensureChartJsLoaded().then(function () {
        if (currentRoute.name === 'game' && currentRoute.param === game.id) {
          renderPriceHistoryChart(game, rangeMode);
        }
      }).catch(function () {});
      return;
    }
    if (priceHistoryChart) {
      priceHistoryChart.destroy();
      priceHistoryChart = null;
    }

    const isDark = document.documentElement.classList.contains('dark');
    const brandHex = isDark ? '#00c853' : '#cf4708';
    const brandFill = isDark ? 'rgba(0, 200, 83, 0.14)' : 'rgba(249, 115, 22, 0.14)';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.10)';
    const tickColor = isDark ? '#b8bec9' : '#475569';
    const hlColor = isDark ? '#fbbf24' : '#ea580c';

    let labels = [];
    let values = [];
    let events = [];

    if (rangeMode === 'seasonal' && game.sales) {
      const order = [
        ['weekly', 'Тижневий'],
        ['spring', 'Весняний'],
        ['summer', 'Літній'],
        ['autumn', 'Осінній'],
        ['winter', 'Зимовий']
      ];
      labels = order.map(function (o) { return o[1]; });
      values = order.map(function (o) { return Math.round((game.sales[o[0]][0] + game.sales[o[0]][1]) / 2); });
      events = order.map(function (o) {
        return 'Діапазон: ' + formatUAH(game.sales[o[0]][0]) + ' – ' + formatUAH(game.sales[o[0]][1]);
      });
    } else {
      let pts = game.priceHistory || [];
      if (rangeMode === '1y') {
        pts = pts.slice(-5);
      }
      labels = pts.map(function (p) { return p.date; });
      values = pts.map(function (p) { return p.price; });
      events = pts.map(function (p) { return p.event; });
    }

    const hlSeries = labels.map(function () { return game.historicalLow.price; });

    priceHistoryChart = new Chart(canvas.getContext('2d'), {
      type: rangeMode === 'seasonal' ? 'bar' : 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: rangeMode === 'seasonal' ? 'Середня ціна розпродажу (₴)' : 'Ціна в Steam (₴)',
            data: values,
            borderColor: brandHex,
            backgroundColor: rangeMode === 'seasonal' ? brandHex : brandFill,
            borderWidth: 2.5,
            fill: rangeMode !== 'seasonal',
            stepped: rangeMode !== 'seasonal' ? 'before' : false,
            tension: 0.15,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: brandHex,
            borderRadius: rangeMode === 'seasonal' ? 8 : 0
          },
          {
            label: 'Historical Low (' + formatUAH(game.historicalLow.price) + ')',
            data: hlSeries,
            type: 'line',
            borderColor: hlColor,
            borderWidth: 1.5,
            borderDash: [6, 4],
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: { color: tickColor, font: { family: 'Inter, sans-serif', size: 12, weight: '600' } }
          },
          tooltip: {
            callbacks: {
              afterLabel: function (ctx) {
                if (ctx.datasetIndex === 0 && events[ctx.dataIndex]) {
                  return 'Подія: ' + events[ctx.dataIndex];
                }
                return '';
              },
              label: function (ctx) {
                return ctx.dataset.label + ': ' + formatUAH(ctx.parsed.y);
              }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: tickColor, font: { size: 11 } },
            grid: { color: gridColor }
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: tickColor,
              font: { size: 11 },
              callback: function (v) { return v + ' ₴'; }
            },
            grid: { color: gridColor }
          }
        }
      }
    });
  }

  function renderGameDetailPage(gameId) {
    const root = document.getElementById('game-detail-root');
    if (!root) return;

    if (!window.LootRadar.data.isReady()) {
      root.innerHTML = '<div class="p-12 text-center text-muted">Завантаження аналітики гри з JSON...</div>';
      return;
    }

    const game = window.LootRadar.data.getById(gameId);
    if (!game) {
      document.title = 'Гру не знайдено — LootRadar';
      root.innerHTML =
        '<div class="max-w-xl mx-auto my-12 p-8 rounded-2xl bg-surface border border-subtle text-center">' +
          '<i class="fa-solid fa-circle-question text-4xl text-brand mb-3" aria-hidden="true"></i>' +
          '<h1 class="text-2xl font-extrabold text-ink mb-2">Гру не знайдено в каталозі</h1>' +
          '<p class="text-sm text-muted mb-6">Перевірте посилання або поверніться до загальної стрічки знижок.</p>' +
          '<a href="#/" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-onbrand font-bold text-sm">Повернутися на радар</a>' +
        '</div>';
      return;
    }

    document.title = game.title + ' — Історія цін та знижка Steam | LootRadar';

    const inWl = window.LootRadar.wishlist.has(game.id);
    const heat = window.LootRadar.community.getHeatScore(game);
    const comments = window.LootRadar.community.getComments(game.id);
    const pinnedInsight = comments.find(function (c) { return c.pinned && !c.softHidden; }) ||
      comments.filter(function (c) { return !c.softHidden; }).sort(function (a, b) { return b.upvotes - a.upvotes; })[0] || null;
    const editions = window.LootRadar.data.getEditions(game.id);
    const dlcs = window.LootRadar.data.getDlcs(game.id);
    const related = window.LootRadar.data.getRelated(game, 4);
    const isAuth = window.LootRadar.auth.isLoggedIn();
    const savingsUAH = Math.max(0, game.basePrice - game.currentPrice);

    // Media screenshots (Steam CDN + Fancybox v5)
    const steamHeroImg = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/' + game.steamAppId + '/library_hero.jpg';
    const steamCapsuleImg = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/' + game.steamAppId + '/capsule_616x353.jpg';

    root.innerHTML =
      '<!-- Заголовок і теги (без хлібних крихт: навігація вже є в шапці та нижньому меню) -->' +
      '<header class="mb-4 sm:mb-5">' +
        '<h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headings text-ink mb-2">' + escapeHtml(game.title) + '</h1>' +
        '<div class="flex flex-wrap items-center gap-2 text-xs">' +
          '<span class="text-muted font-semibold">' + escapeHtml(game.developer) + ' · ' + game.releaseYear + '</span>' +
          '<span class="px-2 py-0.5 rounded-md bg-brand/15 text-brand border border-brand/30 font-bold">Steam Deck: ' + escapeHtml(game.steamDeck) + '</span>' +
          (game.uaLoc ? '<span class="px-2 py-0.5 rounded-md bg-brand/15 text-brand border border-brand/30 font-bold">🇺🇦 Українська локалізація</span>' : '') +
          '<span class="px-2 py-0.5 rounded-md bg-surface border border-subtle text-ink font-semibold">★ ' + game.steamRating + '% (' + game.reviewCount.toLocaleString('uk-UA') + ')</span>' +
          (game.tags || []).map(function (t) {
            return '<a href="#/deals?genre=' + encodeURIComponent(t) + '" class="px-2 py-0.5 rounded-md bg-surface border border-subtle hover:border-brand text-muted hover:text-brand">' + escapeHtml(t) + '</a>';
          }).join('') +
        '</div>' +
      '</header>' +

      '<!-- Основна сітка: Обкладинка + Медіа (Fancybox v5) та Ціновий блок -->' +
      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 mb-10">' +
        '<div class="lg:col-span-7 space-y-3">' +
          '<a href="' + escapeHtml(game.cover) + '" data-fancybox="game-media-' + escapeHtml(game.id) + '" data-caption="' + escapeHtml(game.title) + ' — Постер Steam (' + formatUAH(game.currentPrice) + ')" class="group block relative aspect-[16/9] rounded-2xl overflow-hidden isolate bg-surface border border-subtle cursor-zoom-in">' +
            '<img src="' + escapeHtml(game.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="Постер ' + escapeHtml(game.title) + '" class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300">' +
            '<span class="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-surface/90 border border-subtle text-xs font-bold text-ink backdrop-blur-sm"><i class="fa-solid fa-expand text-brand mr-1.5" aria-hidden="true"></i>Відкрити в галереї</span>' +
          '</a>' +
          '<div class="hidden sm:grid grid-cols-2 gap-3">' +
            '<a href="' + escapeHtml(steamCapsuleImg) + '" data-fancybox="game-media-' + escapeHtml(game.id) + '" data-caption="' + escapeHtml(game.title) + ' — Прев\'ю Steam" class="block aspect-[16/9] rounded-xl overflow-hidden bg-surface border border-subtle hover:border-brand">' +
              '<img src="' + escapeHtml(steamCapsuleImg) + '" onerror="this.src=\'' + escapeHtml(game.cover) + '\'" alt="Прев\'ю ' + escapeHtml(game.title) + '" loading="lazy" class="w-full h-full object-cover">' +
            '</a>' +
            '<a href="' + escapeHtml(steamHeroImg) + '" data-fancybox="game-media-' + escapeHtml(game.id) + '" data-caption="' + escapeHtml(game.title) + ' — Широкоформатний арт" class="block aspect-[16/9] rounded-xl overflow-hidden bg-surface border border-subtle hover:border-brand">' +
              '<img src="' + escapeHtml(steamHeroImg) + '" onerror="this.src=\'' + escapeHtml(game.cover) + '\'" alt="Арт ' + escapeHtml(game.title) + '" loading="lazy" class="w-full h-full object-cover">' +
            '</a>' +
          '</div>' +
          '<p class="text-sm text-muted leading-relaxed pt-1">' + escapeHtml(game.description) + '</p>' +
        '</div>' +

        '<!-- Правий Price Box (Figma 02_Game) -->' +
        '<aside class="order-first lg:order-none lg:col-span-5 self-start lg:sticky lg:top-20 p-4 sm:p-6 rounded-2xl bg-surface border border-subtle space-y-4">' +
          '<div class="space-y-3">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-xs font-bold uppercase tracking-wider text-muted">Поточна ціна Steam (UAH)</span>' +
              (game.isFree
                ? '<span class="px-2.5 py-1 rounded-md text-xs font-extrabold bg-brand text-onbrand">100% FREE</span>'
                : game.isHistoricalLow
                  ? '<span class="px-2.5 py-1 rounded-md text-xs font-extrabold bg-brand text-onbrand">Historical Low</span>'
                  : '<span class="px-2.5 py-1 rounded-md text-xs font-bold bg-surface-dark border border-subtle text-muted">Активна акція</span>') +
            '</div>' +

            (game.fakeDiscountFlag
              ? '<div class="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-500 dark:text-red-300 flex items-start gap-2.5">' +
                  '<i class="fa-solid fa-triangle-exclamation mt-0.5 shrink-0" aria-hidden="true"></i>' +
                  '<div><strong class="block mb-0.5">Детектор фейкових знижок попереджає:</strong>' + escapeHtml(game.fakeDiscountNote) + '</div>' +
                '</div>'
              : '') +

            '<div class="flex items-baseline gap-3 tabular-nums">' +
              '<strong class="text-3xl sm:text-4xl font-extrabold font-headings text-brand">' + (game.isFree ? '0 ₴' : formatUAH(game.currentPrice)) + '</strong>' +
              '<del class="text-base text-muted">' + formatUAH(game.basePrice) + '</del>' +
              '<span class="px-2 py-0.5 rounded-md bg-brand/15 border border-brand/30 text-brand text-xs font-extrabold">-' + game.discountPct + '%</span>' +
            '</div>' +
            '<p class="text-xs text-muted">Економія <strong class="text-ink">' + formatUAH(savingsUAH) + '</strong> · Історичний мінімум: <strong class="text-brand">' + formatUAH(game.historicalLow.price) + '</strong> (' + escapeHtml(game.historicalLow.date) + ')</p>' +
          '</div>' +

          '<!-- Основні дії одразу під ціною -->' +
          '<div class="space-y-2.5">' +
            '<a href="' + escapeHtml(game.steamUrl) + '" target="_blank" rel="noopener noreferrer" class="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover active:bg-brand-active text-onbrand font-extrabold text-sm transition-colors shadow-md">' +
              '<i class="fa-brands fa-steam text-base" aria-hidden="true"></i>' +
              '<span>' + (game.isFree ? 'Забрати безкоштовно в Steam' : 'Купити в Steam') + '</span>' +
            '</a>' +
            '<div class="grid grid-cols-[1fr_1fr_auto] gap-2.5">' +
              '<button type="button" data-wl-toggle="' + escapeHtml(game.id) + '" data-wl-style="detail" aria-pressed="' + String(inWl) + '" class="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors ' + (inWl ? 'bg-brand/15 border-brand text-brand' : 'bg-surface-dark border-subtle text-ink hover:border-brand') + '">' +
                '<i class="fa-solid fa-heart" aria-hidden="true"></i>' +
                '<span>' + (inWl ? 'У бажаному' : '+ В Обране') + '</span>' +
              '</button>' +
              '<button type="button" id="add-to-calc-btn" class="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-surface-dark border border-subtle hover:border-brand text-ink hover:text-brand text-xs sm:text-sm font-bold transition-colors">' +
                '<i class="fa-solid fa-calculator text-brand" aria-hidden="true"></i>' +
                '<span>У бюджет</span>' +
              '</button>' +
              '<button type="button" id="share-game-btn" class="w-11 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-surface-dark border border-subtle hover:border-brand text-ink hover:text-brand transition-colors" aria-label="Поділитися посиланням на гру" title="Поділитися">' +
                '<i class="fa-solid fa-share-nodes text-brand" aria-hidden="true"></i>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div>' +
            '<dl class="grid grid-cols-2 gap-2.5 pt-3 border-t border-subtle text-xs">' +
              '<div class="p-3 rounded-xl bg-surface-dark border border-subtle"><dt class="text-muted">Літній розпродаж</dt><dd class="font-bold text-ink mt-0.5 tabular-nums">' + formatUAH(game.sales.summer[0]) + ' – ' + formatUAH(game.sales.summer[1]) + '</dd></div>' +
              '<div class="p-3 rounded-xl bg-surface-dark border border-subtle"><dt class="text-muted">Зимовий розпродаж</dt><dd class="font-bold text-ink mt-0.5 tabular-nums">' + formatUAH(game.sales.winter[0]) + ' – ' + formatUAH(game.sales.winter[1]) + '</dd></div>' +
              '<div class="p-3 rounded-xl bg-surface-dark border border-subtle"><dt class="text-muted">Тренд ціни</dt><dd class="font-bold text-ink mt-0.5">' + (game.priceDecay.dropsEachSale ? '↓ -' + game.priceDecay.stepPct + '% за цикл' : 'Стабільна ціна') + '</dd></div>' +
              '<div class="p-3 rounded-xl bg-surface-dark border border-subtle"><dt class="text-muted">Платформи</dt><dd class="font-bold text-ink mt-0.5 uppercase">' + escapeHtml(game.platforms.join(' · ')) + '</dd></div>' +
            '</dl>' +
          '</div>' +
        '</aside>' +
      '</div>' +

      '<!-- 5-річний графік історії цін (Chart.js v4 CDN) -->' +
      '<section class="mb-10 p-5 sm:p-6 rounded-2xl bg-surface border border-subtle" aria-labelledby="price-chart-heading">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">' +
          '<div>' +
            '<h2 id="price-chart-heading" class="text-lg sm:text-xl font-extrabold font-headings text-ink">Історія цін у Steam (UAH)</h2>' +
            '<p class="text-xs text-muted mt-0.5">Ретроспектива сезонних розпродажів та лінія Historical Low</p>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 bg-surface-dark p-1 rounded-xl border border-subtle text-xs" role="group" aria-label="Період графіка цін">' +
            '<button type="button" data-chart-range="all" class="px-3 py-1.5 rounded-lg font-bold ' + (activeChartRange === 'all' ? 'bg-brand text-onbrand' : 'text-muted hover:text-ink') + '">5 років</button>' +
            '<button type="button" data-chart-range="1y" class="px-3 py-1.5 rounded-lg font-bold ' + (activeChartRange === '1y' ? 'bg-brand text-onbrand' : 'text-muted hover:text-ink') + '">1 рік</button>' +
            '<button type="button" data-chart-range="seasonal" class="px-3 py-1.5 rounded-lg font-bold ' + (activeChartRange === 'seasonal' ? 'bg-brand text-onbrand' : 'text-muted hover:text-ink') + '">5 сезонів</button>' +
          '</div>' +
        '</div>' +
        '<div class="relative h-64 sm:h-72 w-full"><canvas id="game-price-chart" aria-label="Графік динаміки ціни гри"></canvas></div>' +
      '</section>' +

      '<!-- Видання та DLC (якщо є в базі) -->' +
      ((editions.length > 0 || dlcs.length > 0)
        ? '<section class="mb-10 p-5 sm:p-6 rounded-2xl bg-surface border border-subtle" aria-labelledby="editions-heading">' +
            '<h2 id="editions-heading" class="text-lg sm:text-xl font-extrabold font-headings text-ink mb-4">Пов\'язані видання та DLC</h2>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
              editions.concat(dlcs).map(function (sub) {
                return (
                  '<div class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-dark border border-subtle">' +
                    '<div class="min-w-0">' +
                      '<span class="inline-block text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-brand/15 text-brand mb-1">' + (sub.kind === 'edition' ? 'Видання' : 'DLC') + '</span>' +
                      '<div class="text-xs sm:text-sm font-bold text-ink truncate">' + escapeHtml(sub.title) + '</div>' +
                      '<div class="text-[11px] text-muted">Літо: ' + formatUAH(sub.sales.summer[0]) + ' – ' + formatUAH(sub.sales.summer[1]) + '</div>' +
                    '</div>' +
                    '<button type="button" data-add-sub-calc="' + escapeHtml(sub.id) + '" class="px-3 py-2 rounded-lg bg-brand/15 hover:bg-brand text-brand hover:text-onbrand font-bold text-xs shrink-0 transition-colors">+ У бюджет</button>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</section>'
        : '') +

      '<!-- ВІДЖЕТ ОБГОВОРЕННЯ ГРИ (ексклюзивно на сторінці гри) -->' +
      '<section id="discussion" class="mb-10 p-5 sm:p-7 rounded-2xl bg-surface border border-subtle space-y-6" aria-labelledby="discussion-heading"></section>' +

      '<!-- Схожі пропозиції -->' +
      '<section aria-labelledby="related-heading">' +
        '<h2 id="related-heading" class="text-xl font-extrabold font-headings text-ink mb-4">Схожі пропозиції</h2>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">' +
          related.map(function (rg) {
            return (
              '<article class="flex flex-col bg-surface border border-subtle hover:border-brand/60 rounded-2xl overflow-hidden transition-colors">' +
                '<a href="#/game/' + encodeURIComponent(rg.id) + '" class="block aspect-[16/9] bg-surface-dark overflow-hidden">' +
                  '<img src="' + escapeHtml(rg.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="' + escapeHtml(rg.title) + '" loading="lazy" class="w-full h-full object-cover">' +
                '</a>' +
                '<div class="p-3.5 flex flex-col flex-1 justify-between gap-2">' +
                  '<h3 class="text-sm font-bold text-ink line-clamp-1"><a href="#/game/' + encodeURIComponent(rg.id) + '" class="hover:text-brand">' + escapeHtml(rg.title) + '</a></h3>' +
                  '<div class="flex items-center justify-between text-xs tabular-nums">' +
                    '<strong class="text-brand font-extrabold">' + formatUAH(rg.currentPrice) + '</strong>' +
                    '<span class="px-1.5 py-0.5 rounded bg-brand/15 text-brand font-bold">-' + rg.discountPct + '%</span>' +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>' +
      '</section>';

    // Ініціалізація Chart.js + Fancybox v5 (ліниве завантаження CDN лише на сторінці гри)
    renderPriceHistoryChart(game, activeChartRange);
    ensureFancyboxLoaded().then(function () {
      if (typeof Fancybox !== 'undefined' && currentRoute.name === 'game' && currentRoute.param === game.id) {
        Fancybox.bind('[data-fancybox="game-media-' + game.id + '"]', {
          Carousel: { transition: 'fade' },
          Images: { Panzoom: { maxScale: 3 } }
        });
      }
    }).catch(function () {});

    // Події на сторінці гри
    root.querySelectorAll('[data-chart-range]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeChartRange = btn.getAttribute('data-chart-range');
        root.querySelectorAll('[data-chart-range]').forEach(function (b) {
          const active = b.getAttribute('data-chart-range') === activeChartRange;
          b.className = 'px-3 py-1.5 rounded-lg font-bold ' + (active ? 'bg-brand text-onbrand' : 'text-muted hover:text-ink');
        });
        renderPriceHistoryChart(game, activeChartRange);
      });
    });

    const addCalcBtn = document.getElementById('add-to-calc-btn');
    if (addCalcBtn) {
      addCalcBtn.addEventListener('click', function () {
        if (window.LootRadarCalculator && typeof window.LootRadarCalculator.addGameById === 'function') {
          window.LootRadarCalculator.addGameById(game.id);
          showToast('«' + game.title + '» додано до калькулятора бюджету!');
          navigateTo('#/calculator');
        }
      });
    }

    root.querySelectorAll('[data-add-sub-calc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const subId = btn.getAttribute('data-add-sub-calc');
        if (window.LootRadarCalculator && typeof window.LootRadarCalculator.addGameById === 'function') {
          window.LootRadarCalculator.addGameById(subId);
          showToast('Позицію додано до калькулятора!');
          navigateTo('#/calculator');
        }
      });
    });

    const shareBtn = document.getElementById('share-game-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        const url = window.location.href;
        if (navigator.clipboard) navigator.clipboard.writeText(url).catch(function () {});
        showToast('Посилання на угоду скопійовано!');
      });
    }

    function renderDiscussionBlock() {
      const discEl = document.getElementById('discussion');
      if (!discEl) return;
      const curHeat = window.LootRadar.community.getHeatScore(game);
      const curComments = window.LootRadar.community.getComments(game.id);
      const curPinned = curComments.find(function (c) { return c.pinned && !c.softHidden; }) ||
        curComments.filter(function (c) { return !c.softHidden; }).sort(function (a, b) { return b.upvotes - a.upvotes; })[0] || null;
      const authed = window.LootRadar.auth.isLoggedIn();
      const worthCls = curHeat.userVote === 'worthIt'
        ? 'bg-brand text-onbrand border-brand'
        : 'bg-surface-dark border-subtle text-ink hover:border-brand';
      const doubtfulCls = curHeat.userVote === 'doubtful'
        ? 'bg-amber-500 text-black border-amber-500'
        : 'bg-surface-dark border-subtle text-muted hover:text-ink';
      const skipCls = curHeat.userVote === 'skip'
        ? 'bg-red-500 text-white border-red-500'
        : 'bg-surface-dark border-subtle text-muted hover:text-red-500';

      discEl.innerHTML =
        '<header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-subtle pb-5">' +
          '<div>' +
            '<h2 id="discussion-heading" class="text-xl sm:text-2xl font-extrabold font-headings text-ink">Обговорення гри та Heat-Score</h2>' +
            '<p class="text-xs sm:text-sm text-muted mt-0.5">Жива оцінка вигідності угоди гравцями LootRadar (' + curHeat.total + ' голосів)</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Голосування за пропозицію">' +
            '<button type="button" data-heat-vote="worthIt" class="min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-colors select-none ' + worthCls + '">👍 Варто брати · ' + curHeat.worthPct + '%</button>' +
            '<button type="button" data-heat-vote="doubtful" class="min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors select-none ' + doubtfulCls + '">🤔 Сумнівно · ' + curHeat.doubtfulPct + '%</button>' +
            '<button type="button" data-heat-vote="skip" class="min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors select-none ' + skipCls + '">👎 Пропустити · ' + curHeat.skipPct + '%</button>' +
          '</div>' +
        '</header>' +

        '<div class="w-full h-2.5 rounded-full bg-surface-dark overflow-hidden flex" aria-hidden="true">' +
          '<div class="bg-brand h-full transition-all" style="width:' + curHeat.worthPct + '%"></div>' +
          '<div class="bg-amber-400 h-full transition-all" style="width:' + curHeat.doubtfulPct + '%"></div>' +
          '<div class="bg-red-500 h-full transition-all" style="width:' + curHeat.skipPct + '%"></div>' +
        '</div>' +

        (curPinned
          ? '<div class="p-4 rounded-xl bg-brand/10 border border-brand/35">' +
              '<div class="flex items-center justify-between gap-2 mb-1.5 text-xs">' +
                '<span class="font-extrabold text-brand"><i class="fa-solid fa-thumbtack mr-1.5" aria-hidden="true"></i>Pinned Community Insight</span>' +
                '<span class="text-muted">' + escapeHtml(curPinned.author) + ' · ' + curPinned.reputation + ' реп. · ▲ ' + curPinned.upvotes + '</span>' +
              '</div>' +
              '<p class="text-xs sm:text-sm text-ink leading-relaxed">' + escapeHtml(curPinned.text) + '</p>' +
            '</div>'
          : '') +

        (authed
          ? '<form id="game-comment-form" class="space-y-3" novalidate>' +
              '<label for="game-comment-input" class="block text-xs font-bold text-ink">Залишити відгук про цю знижку (перевірка антиспам-фільтром):</label>' +
              '<textarea id="game-comment-input" rows="3" maxlength="600" placeholder="Поділіться досвідом: чи варто брати за цією ціною, як гра йде на Steam Deck, чи потрібні DLC..." class="w-full p-3.5 rounded-xl bg-surface-dark border border-subtle text-ink text-sm placeholder-muted focus:outline-none focus:border-brand resize-y"></textarea>' +
              '<p id="game-comment-msg" class="hidden text-xs font-semibold px-3 py-2 rounded-lg border" role="alert"></p>' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<span class="text-[11px] text-muted">Репутація ' + window.LootRadar.auth.getUser().reputation + ' · Захист від обфускованих посилань (w w w, [.], hxxp)</span>' +
                '<button type="submit" class="min-h-[42px] px-5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs sm:text-sm">Опублікувати</button>' +
              '</div>' +
            '</form>'
          : '<div class="p-4 rounded-xl bg-surface-dark border border-subtle flex flex-wrap items-center justify-between gap-3">' +
              '<span class="text-xs sm:text-sm text-muted">Увійдіть через Steam, щоб голосувати у Heat-Score та залишати коментарі.</span>' +
              '<button type="button" onclick="window.openSteamLoginModal(\'#/game/' + encodeURIComponent(game.id) + '\')" class="px-4 py-2 rounded-xl bg-brand text-onbrand font-bold text-xs"><i class="fa-brands fa-steam mr-1.5"></i>Увійти через Steam</button>' +
            '</div>') +

        '<div class="space-y-3">' +
          (curComments.length === 0
            ? '<p class="text-xs sm:text-sm text-muted py-4 text-center">Поки що немає коментарів для цієї гри. Станьте першим!</p>'
            : curComments.map(function (c) {
                if (c.softHidden) {
                  return (
                    '<article class="p-3.5 rounded-xl bg-surface-dark border border-subtle text-xs text-muted flex items-center justify-between gap-2">' +
                      '<span><i class="fa-solid fa-eye-slash mr-1.5" aria-hidden="true"></i>Коментар приховано системою модерації (soft-hide після ' + c.reports + ' скарг).</span>' +
                      '<details><summary class="cursor-pointer text-brand font-semibold">Переглянути</summary><p class="mt-2 text-ink">' + escapeHtml(c.text) + '</p></details>' +
                    '</article>'
                  );
                }
                return (
                  '<article class="p-4 rounded-xl bg-surface-dark border border-subtle space-y-2">' +
                    '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
                      '<div class="flex items-center gap-2">' +
                        '<strong class="text-ink font-bold">' + escapeHtml(c.author) + '</strong>' +
                        '<span class="px-2 py-0.5 rounded bg-brand/10 text-brand text-[10px] font-bold">' + escapeHtml(c.badge) + ' · ' + c.reputation + '</span>' +
                      '</div>' +
                      '<time class="text-[11px] text-muted">' + formatShortDate(c.createdAt) + '</time>' +
                    '</div>' +
                    '<p class="text-xs sm:text-sm text-ink leading-relaxed">' + escapeHtml(c.text) + '</p>' +
                    '<div class="flex items-center gap-3 pt-1 text-xs">' +
                      '<button type="button" data-upvote-comment="' + escapeHtml(c.id) + '" class="inline-flex items-center gap-1 font-bold ' + (c.userUpvoted ? 'text-brand' : 'text-muted hover:text-brand') + '">▲ ' + c.upvotes + '</button>' +
                      '<button type="button" data-report-comment="' + escapeHtml(c.id) + '" class="text-muted hover:text-red-500 transition-colors">Поскаржитися' + (c.reports > 0 ? ' (' + c.reports + '/3)' : '') + '</button>' +
                    '</div>' +
                  '</article>'
                );
              }).join('')) +
        '</div>';

      discEl.querySelectorAll('[data-heat-vote]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const res = window.LootRadar.community.vote(game.id, btn.getAttribute('data-heat-vote'));
          if (!res.ok && res.reason === 'auth') {
            window.openSteamLoginModal('#/game/' + encodeURIComponent(game.id));
            return;
          }
          renderDiscussionBlock();
          showToast('Ваш голос Heat-Score враховано!');
        });
      });

      discEl.querySelectorAll('[data-upvote-comment]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          window.LootRadar.community.toggleUpvote(btn.getAttribute('data-upvote-comment'));
          renderDiscussionBlock();
        });
      });

      discEl.querySelectorAll('[data-report-comment]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const cnt = window.LootRadar.community.reportComment(btn.getAttribute('data-report-comment'));
          renderDiscussionBlock();
          showToast(cnt >= 3 ? 'Коментар автоматично приховано (soft-hide).' : 'Скаргу зафіксовано (' + cnt + '/3).');
        });
      });

      const commentForm = document.getElementById('game-comment-form');
      if (commentForm) {
        commentForm.addEventListener('submit', function (ev) {
          ev.preventDefault();
          const textarea = document.getElementById('game-comment-input');
          const msgEl = document.getElementById('game-comment-msg');
          const res = window.LootRadar.community.addComment(game.id, textarea ? textarea.value : '');
          if (!res.ok) {
            if (msgEl) {
              msgEl.textContent = res.message;
              msgEl.className = 'text-xs font-semibold px-3 py-2 rounded-lg border ' +
                (res.reason === 'moderation'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                  : 'bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400');
            }
            return;
          }
          renderDiscussionBlock();
          showToast('Коментар опубліковано!');
        });
      }
    }

    renderDiscussionBlock();
  }

  // ==========================================================================
  // 5. СТОРІНКА 4: WISHLIST (#/wishlist — Figma 03_Wishlist, Auth-gated)
  // ==========================================================================

  function renderAuthGateCard(targetRoute, titleText, descText) {
    return (
      '<div class="max-w-xl mx-auto my-10 p-8 sm:p-10 rounded-3xl bg-surface border border-subtle text-center shadow-lg">' +
        '<div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand text-2xl">' +
          '<i class="fa-brands fa-steam" aria-hidden="true"></i>' +
        '</div>' +
        '<h1 class="text-2xl font-extrabold font-headings text-ink mb-2">' + escapeHtml(titleText) + '</h1>' +
        '<p class="text-sm text-muted leading-relaxed mb-6">' + escapeHtml(descText) + '</p>' +
        '<button type="button" onclick="window.openSteamLoginModal(\'' + targetRoute + '\')" class="min-h-[48px] px-7 py-3 rounded-xl bg-brand hover:bg-brand-hover text-onbrand font-extrabold text-sm inline-flex items-center gap-2">' +
          '<i class="fa-brands fa-steam" aria-hidden="true"></i> Увійти через Steam' +
        '</button>' +
      '</div>'
    );
  }

  function renderWishlistPage() {
    const root = document.getElementById('wishlist-page-root');
    if (!root) return;

    if (!window.LootRadar.auth.isLoggedIn()) {
      root.innerHTML = renderAuthGateCard(
        '#/wishlist',
        'Мій Список бажаного (Auth-gated)',
        'Увійдіть через демо-профіль Steam OpenID, щоб синхронізувати обрані ігри, отримувати Email-дайджест знижок та переносити список у калькулятор розпродажів.'
      );
      return;
    }

    const allItems = window.LootRadar.wishlist.getAll();
    const user = window.LootRadar.auth.getUser();
    const hlCount = allItems.filter(function (i) { return i.isHistoricalLow; }).length;
    const freeCount = allItems.filter(function (i) { return i.isFree; }).length;

    let filtered = allItems.slice();
    if (wishlistFilter === 'hl') filtered = filtered.filter(function (i) { return i.isHistoricalLow; });
    else if (wishlistFilter === 'free') filtered = filtered.filter(function (i) { return i.isFree; });
    else if (wishlistFilter === 'disc50') filtered = filtered.filter(function (i) { return i.discountPct >= 50; });

    if (wishlistSort === 'price') filtered.sort(function (a, b) { return a.currentPrice - b.currentPrice; });
    else if (wishlistSort === 'discount') filtered.sort(function (a, b) { return b.discountPct - a.discountPct; });

    const wlFilterBtnCls = function (key) {
      return wishlistFilter === key ? 'bg-brand text-onbrand' : 'text-muted hover:text-ink';
    };

    root.innerHTML =
      '<header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">' +
        '<div>' +
          '<h1 class="text-2xl sm:text-3xl font-extrabold font-headings text-ink">Мій Список бажаного</h1>' +
          '<p class="text-xs sm:text-sm text-muted mt-1">Стеж за чесними знижками та Historical Low · ' + escapeHtml(user.personaName) + '</p>' +
          '<div class="flex flex-wrap items-center gap-2 mt-3 text-xs">' +
            '<span class="px-2.5 py-1 rounded-lg bg-brand/15 text-brand border border-brand/30 font-bold"><i class="fa-solid fa-check mr-1" aria-hidden="true"></i>Синхронізовано зі Steam</span>' +
            '<span class="px-2.5 py-1 rounded-lg bg-surface border border-subtle text-ink font-semibold">' + allItems.length + ' ігор у списку</span>' +
            '<span class="px-2.5 py-1 rounded-lg bg-surface border border-subtle text-brand font-bold">' + hlCount + ' Historical Low</span>' +
            (freeCount > 0 ? '<span class="px-2.5 py-1 rounded-lg bg-brand/10 border border-brand/30 text-brand font-bold">' + freeCount + ' Free</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<button type="button" id="wl-sync-btn" class="min-h-[42px] px-4 py-2 rounded-xl bg-surface border border-brand/50 hover:border-brand text-brand font-bold text-xs inline-flex items-center gap-2 transition-colors select-none">' +
            '<i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i><span>Оновити</span>' +
          '</button>' +
          '<button type="button" id="wl-to-calc-btn" class="min-h-[42px] px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs inline-flex items-center gap-2 select-none">' +
            '<i class="fa-solid fa-calculator" aria-hidden="true"></i><span>У калькулятор</span>' +
          '</button>' +
          '<button type="button" id="wl-share-btn" class="min-h-[42px] px-4 py-2 rounded-xl bg-surface border border-subtle hover:border-brand text-ink font-semibold text-xs inline-flex items-center gap-2 select-none">' +
            '<i class="fa-solid fa-share-nodes text-brand" aria-hidden="true"></i><span>Поділитися</span>' +
          '</button>' +
        '</div>' +
      '</header>' +

      '<!-- Фільтри та сортування Wishlist -->' +
      '<div class="flex flex-wrap items-center justify-between gap-3 mb-5">' +
        '<div class="flex flex-wrap items-center gap-1.5 bg-surface p-1 rounded-xl border border-subtle text-xs">' +
          '<button type="button" data-wl-filter="all" class="px-3 py-1.5 rounded-lg font-bold select-none ' + wlFilterBtnCls('all') + '">Усі (' + allItems.length + ')</button>' +
          '<button type="button" data-wl-filter="hl" class="px-3 py-1.5 rounded-lg font-bold select-none ' + wlFilterBtnCls('hl') + '">Historical Low (' + hlCount + ')</button>' +
          '<button type="button" data-wl-filter="free" class="px-3 py-1.5 rounded-lg font-bold select-none ' + wlFilterBtnCls('free') + '">100% Free (' + freeCount + ')</button>' +
          '<button type="button" data-wl-filter="disc50" class="px-3 py-1.5 rounded-lg font-bold select-none ' + wlFilterBtnCls('disc50') + '">Знижка ≥ 50%</button>' +
        '</div>' +
        '<select id="wl-sort-select" aria-label="Сортування списку бажаного" class="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface border border-subtle text-ink text-xs font-semibold">' +
          '<option value="added"' + (wishlistSort === 'added' ? ' selected' : '') + '>Сортування: додані раніше</option>' +
          '<option value="price"' + (wishlistSort === 'price' ? ' selected' : '') + '>Спочатку найдешевші</option>' +
          '<option value="discount"' + (wishlistSort === 'discount' ? ' selected' : '') + '>Найбільша знижка (%)</option>' +
        '</select>' +
      '</div>' +

      (filtered.length === 0
        ? '<div class="p-12 text-center rounded-2xl bg-surface border border-subtle">' +
            '<p class="text-sm text-muted mb-4">У цій категорії Wishlist поки немає ігор.</p>' +
            '<a href="#/deals" class="inline-flex items-center px-5 py-2.5 rounded-xl bg-brand text-onbrand font-bold text-xs">Додати ігри з каталогу</a>' +
          '</div>'
        : '<div class="space-y-3">' +
            filtered.map(function (g) {
              const heat = window.LootRadar.community.getHeatScore(g);
              const badgeStr = g.isFree
                ? '<span class="inline-block px-2 py-0.5 rounded bg-brand text-onbrand text-[11px] font-extrabold">FREE -100%</span>'
                : '<span class="font-bold text-brand">-' + g.discountPct + '%</span>' +
                  (g.isHistoricalLow ? '<span class="block text-[11px] text-brand font-semibold">Historical Low</span>' : '<span class="block text-[11px] text-muted">Активна знижка</span>');
              return (
                '<article class="flex flex-col md:grid md:grid-cols-[96px_1fr_140px_130px_auto] items-start md:items-center gap-3 md:gap-4 p-3.5 sm:px-5 rounded-2xl bg-surface border border-subtle hover:border-brand/50 transition-colors">' +
                  '<a href="#/game/' + encodeURIComponent(g.id) + '" class="w-24 aspect-[460/215] md:h-12 rounded-lg overflow-hidden bg-surface-dark border border-subtle block shrink-0">' +
                    '<img src="' + escapeHtml(g.cover) + '" onerror="this.src=\'' + COVER_FALLBACK_SVG + '\'" alt="' + escapeHtml(g.title) + '" class="w-full h-full object-cover">' +
                  '</a>' +
                  '<div class="min-w-0">' +
                    '<h2 class="text-sm sm:text-base font-bold text-ink hover:text-brand truncate"><a href="#/game/' + encodeURIComponent(g.id) + '">' + escapeHtml(g.title) + '</a></h2>' +
                    '<p class="text-xs text-muted mt-0.5">' + escapeHtml(g.genre) + ' · 5р. мін: ' + formatUAH(g.historicalLow ? g.historicalLow.price : g.currentPrice) + ' · 👍 ' + heat.worthPct + '%</p>' +
                  '</div>' +
                  '<div class="text-xs">' + badgeStr + '</div>' +
                  '<div class="tabular-nums md:text-right">' +
                    '<strong class="block text-base font-extrabold text-ink">' + (g.isFree ? 'Безкоштовно' : formatUAH(g.currentPrice)) + '</strong>' +
                    '<del class="text-xs text-muted">' + formatUAH(g.basePrice) + '</del>' +
                  '</div>' +
                  '<div class="w-full md:w-auto flex items-center gap-2">' +
                    '<a href="' + escapeHtml(g.steamUrl) + '" target="_blank" rel="noopener noreferrer" class="flex-1 md:flex-initial min-h-[40px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs">' + (g.isFree ? 'Забрати' : 'Купити') + '</a>' +
                    '<button type="button" data-wl-remove="' + escapeHtml(g.id) + '" class="w-10 h-10 rounded-xl bg-surface-dark border border-subtle hover:border-red-500 text-muted hover:text-red-500 flex items-center justify-center select-none" aria-label="Видалити ' + escapeHtml(g.title) + '"><i class="fa-solid fa-trash-can text-xs" aria-hidden="true"></i></button>' +
                  '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>') +

      '<!-- Нижній банер переходу до Email-розсилки -->' +
      '<div class="mt-8 p-5 rounded-2xl bg-surface-elevated border border-subtle flex flex-wrap items-center justify-between gap-4">' +
        '<div>' +
          '<strong class="text-sm font-bold text-ink block"><i class="fa-regular fa-envelope text-brand mr-1.5" aria-hidden="true"></i>Email-розсилка за твоїм Wishlist</strong>' +
          '<p class="text-xs text-muted mt-0.5">Підтвердь пошту в профілі та обери, що саме надсилати: 100% Free роздачі, Historical Low чи знижки з високим Heat-Score.</p>' +
        '</div>' +
        '<a href="#/profile" class="px-4 py-2.5 rounded-xl bg-surface border border-subtle hover:border-brand text-ink hover:text-brand font-bold text-xs">Налаштувати розсилку</a>' +
      '</div>';

    // Події Wishlist
    root.querySelectorAll('[data-wl-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        wishlistFilter = btn.getAttribute('data-wl-filter');
        renderWishlistPage();
      });
    });

    const sortSel = document.getElementById('wl-sort-select');
    if (sortSel) {
      sortSel.addEventListener('change', function () {
        wishlistSort = sortSel.value;
        renderWishlistPage();
      });
    }

    root.querySelectorAll('[data-wl-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.LootRadar.wishlist.remove(btn.getAttribute('data-wl-remove'));
        renderWishlistPage();
      });
    });

    // Мікровзаємодія синхронізації: "Оновити" -> Loading (800ms) -> Success
    const syncBtn = document.getElementById('wl-sync-btn');
    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        syncBtn.disabled = true;
        syncBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Оновлення...</span>';
        setTimeout(function () {
          syncBtn.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>Синхронізовано!</span>';
          showToast('Wishlist успішно синхронізовано з актуальними цінами UAH.');
          setTimeout(function () {
            syncBtn.disabled = false;
            syncBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i><span>Оновити</span>';
          }, 1500);
        }, 800);
      });
    }

    const toCalcBtn = document.getElementById('wl-to-calc-btn');
    if (toCalcBtn) {
      toCalcBtn.addEventListener('click', function () {
        if (window.LootRadarCalculator && typeof window.LootRadarCalculator.syncWishlistNow === 'function') {
          window.LootRadarCalculator.syncWishlistNow();
        }
        navigateTo('#/calculator');
      });
    }

    const shareBtn = document.getElementById('wl-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        const text = 'Мій LootRadar Wishlist (' + allItems.length + ' ігор): ' + allItems.map(function (i) { return i.title + ' — ' + formatUAH(i.currentPrice); }).join(', ');
        if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
        showToast('Список бажаного скопійовано в буфер обміну!');
      });
    }
  }

  // ==========================================================================
  // 6. СТОРІНКА 5: ПРОФІЛЬ ТА EMAIL-РОЗСИЛКА (#/profile — Double Opt-In демо)
  // ==========================================================================

  function computeDigestMatches(cfg) {
    if (!window.LootRadar || !window.LootRadar.data.isReady()) return { free: [], wl: [] };
    const minHeat = Number(cfg.minHeatScore) || 0;
    const minDisc = Number(cfg.minDiscountPct) || 0;
    const skipFake = Boolean(cfg.excludeFakeDiscounts);
    const seen = new Set();
    const freeMatches = [];
    const wlMatches = [];

    if (cfg.emailNotifyFree) {
      window.LootRadar.data.getGamesOnly().forEach(function (g) {
        if (!g.isFree) return;
        const heat = window.LootRadar.community.getHeatScore(g);
        if (heat.worthPct >= minHeat) {
          freeMatches.push(g);
          seen.add(g.id);
        }
      });
    }

    window.LootRadar.wishlist.getAll().forEach(function (g) {
      if (seen.has(g.id)) return;
      if (skipFake && g.fakeDiscountFlag) return;
      const heat = window.LootRadar.community.getHeatScore(g);
      if (heat.worthPct < minHeat) return;
      const matchesHl = Boolean(cfg.emailNotifyHistoricalLow && (g.isHistoricalLow || g.isFree));
      const matchesAny = Boolean(cfg.emailNotifyAnyDiscount && (g.isFree || (g.discountPct >= minDisc && g.discountPct > 0)));
      if (matchesHl || matchesAny) {
        wlMatches.push(g);
        seen.add(g.id);
      }
    });

    return { free: freeMatches, wl: wlMatches };
  }

  function renderProfilePage() {
    const root = document.getElementById('profile-page-root');
    if (!root) return;

    if (!window.LootRadar.auth.isLoggedIn()) {
      root.innerHTML = renderAuthGateCard(
        '#/profile',
        'Мій профіль та Email-розсилка (Auth-gated)',
        'Увійдіть через демо-профіль Steam OpenID, щоб налаштувати Email-розсилку знижок, улюблені жанри для персоналізації стрічки та переглянути історію оцінок Heat-Score.'
      );
      return;
    }

    const user = window.LootRadar.auth.getUser();
    const st = window.LootRadar.settings.get();
    const wlCount = window.LootRadar.wishlist.getCount();
    const hlCount = window.LootRadar.wishlist.getAll().filter(function (g) { return g.isHistoricalLow; }).length;
    const activity = window.LootRadar.community.getActivity();
    const popularGenres = ['RPG', 'Action', 'FPS', 'Survival', 'Strategy', 'Roguelike', 'Metroidvania', 'Horror', 'Co-op', 'Indie', 'Simulator', 'Puzzle'];
    const emailStatus = st.emailStatus || 'unverified';

    const statusBadgeHtml = emailStatus === 'verified'
      ? '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand/15 border border-brand/35 text-brand text-[11px] font-bold"><i class="fa-solid fa-circle-check" aria-hidden="true"></i>Підтверджено (демо)</span>'
      : emailStatus === 'pending'
        ? '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-600 dark:text-amber-300 text-[11px] font-bold"><i class="fa-regular fa-clock" aria-hidden="true"></i>Очікує підтвердження</span>'
        : '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-dark border border-subtle text-muted text-[11px] font-bold">Не підтверджено</span>';

    root.innerHTML =
      '<header class="mb-6">' +
        '<h1 class="text-2xl sm:text-3xl font-extrabold font-headings text-ink">Мій профіль</h1>' +
        '<p class="text-xs sm:text-sm text-muted mt-1">Твій акаунт Steam, персоналізація стрічки та налаштування Email-розсилки</p>' +
      '</header>' +

      '<!-- Картка користувача -->' +
      '<section class="p-5 sm:p-6 rounded-2xl bg-surface border border-subtle mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
        '<div class="flex items-center gap-4">' +
          '<div class="w-16 h-16 rounded-2xl bg-brand/10 border-2 border-brand flex items-center justify-center shrink-0">' +
            '<img src="assets/icons/icon_profile.svg" data-theme-src-dark="assets/icons/icon_profile.svg" data-theme-src-light="assets/icons/icon_profile-light.svg" alt="' + escapeHtml(user.personaName) + '" width="36" height="36" class="w-9 h-9">' +
          '</div>' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<h2 class="text-lg sm:text-xl font-extrabold font-headings text-ink">' + escapeHtml(user.personaName) + '</h2>' +
              '<span class="px-2 py-0.5 rounded-md bg-brand/15 text-brand border border-brand/30 text-xs font-bold">Репутація: ' + user.reputation + ' · Довірений</span>' +
            '</div>' +
            '<p class="text-xs text-muted mt-0.5">З нами з ' + escapeHtml(user.memberSince) + ' · Steam Level ' + user.steamLevel + ' · Доступ до розширених прав спільноти</p>' +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-2 text-xs font-bold">' +
          '<span class="px-3 py-1.5 rounded-xl bg-brand/15 text-brand border border-brand/30">Steam підключено</span>' +
          '<a href="#/wishlist" class="px-3 py-1.5 rounded-xl bg-surface-dark border border-subtle text-ink hover:border-brand">' + wlCount + ' ігор в Обраному</a>' +
          '<span class="px-3 py-1.5 rounded-xl bg-surface-dark border border-subtle text-brand">' + hlCount + ' Historical Low</span>' +
        '</div>' +
      '</section>' +

      '<!-- 2-колонкова сітка налаштувань -->' +
      '<form id="profile-settings-form" class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8" novalidate>' +
        '<!-- Ліва колонка: Підключення Steam + Улюблені жанри -->' +
        '<div class="space-y-6">' +
          '<section class="p-5 rounded-2xl bg-surface border border-subtle space-y-4">' +
            '<h3 class="text-base font-bold font-headings text-ink">Підключення Steam OpenID 2.0</h3>' +
            '<div class="p-3.5 rounded-xl bg-surface-dark border border-subtle flex items-center justify-between gap-3">' +
              '<div class="min-w-0">' +
                '<div class="text-sm font-bold text-ink">' + escapeHtml(user.personaName) + '</div>' +
                '<div class="text-xs text-muted truncate">SteamID64: <code id="prof-steam-id" class="text-ink">' + escapeHtml(user.steamId) + '</code></div>' +
              '</div>' +
              '<button type="button" id="copy-steamid-btn" class="px-3 py-1.5 rounded-lg bg-surface border border-subtle hover:border-brand text-xs font-bold text-ink shrink-0 select-none">Копіювати ID</button>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">' +
              '<div><label for="prof-region" class="block text-muted mb-1">Регіон і валюта</label><input id="prof-region" type="text" readonly value="' + escapeHtml(st.region) + '" class="w-full h-10 px-3 rounded-lg bg-surface-dark border border-subtle text-muted"></div>' +
              '<div class="flex items-end">' + renderProfileToggle('autoSyncWishlist', 'Автосинхронізація Steam', 'Оновлювати Wishlist щодня', st.autoSyncWishlist) + '</div>' +
            '</div>' +
          '</section>' +

          '<section class="p-5 rounded-2xl bg-surface border border-subtle space-y-3">' +
            '<h3 class="text-base font-bold font-headings text-ink">Улюблені жанри (персоналізація стрічки)</h3>' +
            '<p class="text-xs text-muted">Обрані жанри додають бонус пріоритету у каталозі знижок (#/deals).</p>' +
            '<div class="flex flex-wrap gap-2">' +
              popularGenres.map(function (gn) {
                const checked = (st.favoriteGenres || []).indexOf(gn) !== -1;
                return (
                  '<label class="cursor-pointer">' +
                    '<input type="checkbox" name="favGenre" value="' + escapeHtml(gn) + '" class="peer sr-only"' + (checked ? ' checked' : '') + '>' +
                    '<span class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold border border-subtle bg-surface-dark text-muted peer-checked:bg-brand peer-checked:text-onbrand peer-checked:border-brand transition-colors select-none">' + escapeHtml(gn) + '</span>' +
                  '</label>'
                );
              }).join('') +
            '</div>' +
          '</section>' +
        '</div>' +

        '<!-- Права колонка: Компактний блок Email-розсилки з чесним Double Opt-In -->' +
        '<section class="p-5 rounded-2xl bg-surface border border-subtle space-y-4 flex flex-col justify-between">' +
          '<div class="space-y-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<h3 class="text-base font-bold font-headings text-ink"><i class="fa-regular fa-envelope text-brand mr-2" aria-hidden="true"></i>Email-розсилка знижок</h3>' +
              '<div id="prof-email-status-wrap">' + statusBadgeHtml + '</div>' +
            '</div>' +

            '<!-- Поле пошти + Double Opt-In підтвердження -->' +
            '<div class="p-3.5 rounded-xl bg-surface-dark border border-subtle space-y-2.5">' +
              '<label for="prof-email" class="block text-xs font-semibold text-ink">Електронна пошта для дайджесту</label>' +
              '<div class="flex flex-col sm:flex-row gap-2">' +
                '<input id="prof-email" name="digestEmail" type="email" autocomplete="email" placeholder="you@example.com" value="' + escapeHtml(st.digestEmail || '') + '" class="flex-1 min-h-[40px] px-3 rounded-lg bg-surface border border-subtle text-ink text-xs sm:text-sm focus:border-brand focus:outline-none">' +
                '<button type="button" id="prof-verify-email-btn" class="min-h-[40px] px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-hover text-onbrand font-bold text-xs whitespace-nowrap select-none">' +
                  (emailStatus === 'verified' ? 'Пошту підтверджено' : (emailStatus === 'pending' ? 'Надіслати ще раз' : 'Підтвердити пошту')) +
                '</button>' +
              '</div>' +
              '<p id="prof-email-err" class="hidden text-xs text-red-500 dark:text-red-400 font-semibold" role="alert"></p>' +
              '<p class="text-[11px] text-muted leading-snug">Steam OpenID 2.0 не передає пошту користувача. Розсилка активується лише після підтвердження адреси (Double Opt-In).</p>' +
              '<div id="prof-pending-slot">' +
                (emailStatus === 'pending'
                  ? '<div id="prof-pending-box" class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/35 flex flex-wrap items-center justify-between gap-2 text-[11px]">' +
                      '<span class="text-ink">Демо-режим без сервера: лист із токеном імітовано локально.</span>' +
                      '<button type="button" id="prof-simulate-confirm-btn" class="min-h-[32px] px-3 py-1 rounded-md bg-brand text-onbrand font-bold text-[11px] select-none">Симулювати перехід із листа</button>' +
                    '</div>'
                  : '') +
              '</div>' +
            '</div>' +

            '<!-- Що саме надсилати -->' +
            '<div class="space-y-2">' +
              '<span class="block text-xs font-bold text-ink">Що надсилати на пошту:</span>' +
              renderProfileToggle('emailNotifyFree', '100% безкоштовні роздачі (Free Hub)', 'Термінові роздачі Steam із дедлайном', st.emailNotifyFree) +
              renderProfileToggle('emailNotifyHistoricalLow', 'Historical Low у Wishlist', 'Лише коли обрана гра оновлює 5-річний мінімум', st.emailNotifyHistoricalLow) +
              renderProfileToggle('emailNotifyAnyDiscount', 'Будь-яка знижка у Wishlist', 'Усі акції на обрані ігри (з урахуванням фільтрів нижче)', st.emailNotifyAnyDiscount) +
            '</div>' +

            '<!-- Фільтри якості розсилки (Heat-Score, мін. знижка, анти-фейк, частота) -->' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">' +
              '<div>' +
                '<label for="prof-min-heat" class="block text-muted mb-1 font-semibold">Схвалення гравців</label>' +
                '<select id="prof-min-heat" name="minHeatScore" class="w-full h-10 px-2.5 rounded-lg bg-surface-dark border border-subtle text-ink text-xs font-semibold">' +
                  '<option value="0"' + (Number(st.minHeatScore) === 0 ? ' selected' : '') + '>Будь-який Heat</option>' +
                  '<option value="70"' + (Number(st.minHeatScore) === 70 ? ' selected' : '') + '>Heat ≥ 70% (рек.)</option>' +
                  '<option value="85"' + (Number(st.minHeatScore) === 85 ? ' selected' : '') + '>Heat ≥ 85% (топ)</option>' +
                '</select>' +
              '</div>' +
              '<div>' +
                '<label for="prof-min-disc" class="block text-muted mb-1 font-semibold">Мін. знижка</label>' +
                '<select id="prof-min-disc" name="minDiscountPct" class="w-full h-10 px-2.5 rounded-lg bg-surface-dark border border-subtle text-ink text-xs font-semibold">' +
                  '<option value="0"' + (Number(st.minDiscountPct) === 0 ? ' selected' : '') + '>Будь-яка</option>' +
                  '<option value="25"' + (Number(st.minDiscountPct) === 25 ? ' selected' : '') + '>Знижка ≥ 25%</option>' +
                  '<option value="50"' + (Number(st.minDiscountPct) === 50 ? ' selected' : '') + '>Знижка ≥ 50%</option>' +
                  '<option value="75"' + (Number(st.minDiscountPct) === 75 ? ' selected' : '') + '>Знижка ≥ 75%</option>' +
                '</select>' +
              '</div>' +
              '<div>' +
                '<label for="prof-freq" class="block text-muted mb-1 font-semibold">Частота листів</label>' +
                '<select id="prof-freq" name="alertFrequency" class="w-full h-10 px-2.5 rounded-lg bg-surface-dark border border-subtle text-ink text-xs font-semibold">' +
                  '<option value="instant"' + (st.alertFrequency === 'instant' ? ' selected' : '') + '>Одразу</option>' +
                  '<option value="daily"' + (st.alertFrequency === 'daily' ? ' selected' : '') + '>Щодня о 19:00</option>' +
                  '<option value="weekly"' + (st.alertFrequency === 'weekly' ? ' selected' : '') + '>Щотижня</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
            renderProfileToggle('excludeFakeDiscounts', 'Ігнорувати фейкові знижки', 'Не надсилати ігри зі штучно завищеною базовою ціною', st.excludeFakeDiscounts) +

            '<!-- Живий попередній перегляд розсилки -->' +
            '<div id="prof-digest-preview" class="p-3 rounded-xl bg-brand/10 border border-brand/25 text-xs space-y-1.5"></div>' +
          '</div>' +

          '<div class="pt-3 border-t border-subtle flex flex-wrap items-center justify-between gap-3">' +
            '<button type="submit" class="min-h-[42px] px-5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-onbrand font-extrabold text-xs sm:text-sm select-none">Зберегти налаштування</button>' +
            '<span id="prof-saved-note" class="text-xs text-brand font-semibold">' + (st.savedAt ? 'Збережено о ' + escapeHtml(st.savedAt) : '') + '</span>' +
          '</div>' +
        '</section>' +
      '</form>' +

      '<!-- Історія оцінок та активності -->' +
      '<section class="p-5 rounded-2xl bg-surface border border-subtle mb-6">' +
        '<h3 class="text-base font-bold font-headings text-ink mb-3">Історія моїх оцінок та активності</h3>' +
        (activity.length === 0
          ? '<p class="text-xs text-muted">Ви ще не оцінювали угоди. Відкрийте будь-яку гру та проголосуйте у Heat-Score!</p>'
          : '<ul class="divide-y divide-subtle text-xs">' +
              activity.slice(0, 8).map(function (act) {
                const label = act.type === 'vote'
                  ? 'Оцінка Heat-Score: ' + (act.choice === 'worthIt' ? '👍 Варто брати' : act.choice === 'doubtful' ? '🤔 Сумнівно' : '👎 Пропустити')
                  : 'Коментар: «' + escapeHtml(act.snippet || '') + '»';
                return (
                  '<li class="py-2.5 flex items-center justify-between gap-3">' +
                    '<div class="min-w-0">' +
                      '<a href="#/game/' + encodeURIComponent(act.gameId) + '" class="font-bold text-ink hover:text-brand">' + escapeHtml(act.gameTitle) + '</a>' +
                      '<span class="block text-muted mt-0.5">' + label + '</span>' +
                    '</div>' +
                    '<time class="text-[11px] text-muted shrink-0">' + formatShortDate(act.at) + '</time>' +
                  '</li>'
                );
              }).join('') +
            '</ul>') +
      '</section>' +

      '<!-- Керування акаунтом -->' +
      '<section class="p-5 rounded-2xl bg-surface border border-subtle flex flex-wrap items-center justify-between gap-4">' +
        '<div>' +
          '<h3 class="text-sm font-bold text-ink">Керування демо-акаунтом</h3>' +
          '<p class="text-xs text-muted">Ти контролюєш свої локальні дані в браузері (localStorage).</p>' +
        '</div>' +
        '<div class="flex items-center gap-2.5">' +
          '<button type="button" onclick="window.handleLogoutSite()" class="min-h-[40px] px-4 py-2 rounded-xl bg-surface-dark border border-subtle hover:border-brand text-ink text-xs font-bold select-none">Вийти</button>' +
          '<button type="button" id="reset-demo-data-btn" class="min-h-[40px] px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20 text-xs font-bold select-none">Скинути демо-дані</button>' +
        '</div>' +
      '</section>';

    if (window.LootRadarTheme && window.LootRadarTheme.applyThemeImages) {
      window.LootRadarTheme.applyThemeImages();
    }

    const form = document.getElementById('profile-settings-form');
    const emailInput = document.getElementById('prof-email');
    const emailErr = document.getElementById('prof-email-err');
    const previewEl = document.getElementById('prof-digest-preview');
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function readDraftDigestConfig() {
      if (!form) return st;
      return {
        emailNotifyFree: Boolean(form.querySelector('[name="emailNotifyFree"]').checked),
        emailNotifyHistoricalLow: Boolean(form.querySelector('[name="emailNotifyHistoricalLow"]').checked),
        emailNotifyAnyDiscount: Boolean(form.querySelector('[name="emailNotifyAnyDiscount"]').checked),
        minHeatScore: Number(form.querySelector('[name="minHeatScore"]').value) || 0,
        minDiscountPct: Number(form.querySelector('[name="minDiscountPct"]').value) || 0,
        excludeFakeDiscounts: Boolean(form.querySelector('[name="excludeFakeDiscounts"]').checked)
      };
    }

    function updateDigestPreview() {
      if (!previewEl) return;
      const cfg = readDraftDigestConfig();
      const matched = computeDigestMatches(cfg);
      const total = matched.free.length + matched.wl.length;
      const combined = matched.free.concat(matched.wl);
      const curStatus = window.LootRadar.settings.get().emailStatus || 'unverified';
      const stateHint = curStatus === 'verified'
        ? '<span class="text-brand font-bold">Розсилка активна (демо)</span>'
        : '<span class="text-muted">Активується після підтвердження Email</span>';

      previewEl.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<strong class="text-ink">Попередній перегляд листа: <span class="text-brand">' + total + ' ігор</span> (' + matched.free.length + ' Free · ' + matched.wl.length + ' Wishlist)</strong>' +
          stateHint +
        '</div>' +
        (combined.length > 0
          ? '<div class="flex flex-wrap gap-1.5 pt-1">' +
              combined.slice(0, 5).map(function (g) {
                return '<a href="#/game/' + encodeURIComponent(g.id) + '" class="px-2 py-0.5 rounded bg-surface border border-subtle hover:border-brand text-[11px] font-semibold text-ink">' + escapeHtml(g.title) + ' (' + (g.isFree ? 'FREE' : '-' + g.discountPct + '%') + ')</a>';
              }).join('') +
              (combined.length > 5 ? '<span class="text-[11px] text-muted self-center">+' + (combined.length - 5) + ' ще</span>' : '') +
            '</div>'
          : '<p class="text-[11px] text-muted">За поточними фільтрами листів не буде — спробуйте знизити поріг Heat-Score або увімкнути Free-роздачі.</p>');
    }

    const statusWrap = document.getElementById('prof-email-status-wrap');
    const pendingSlot = document.getElementById('prof-pending-slot');
    const verifyBtn = document.getElementById('prof-verify-email-btn');

    function syncEmailVerificationUI(nextStatus) {
      if (statusWrap) {
        statusWrap.innerHTML = nextStatus === 'verified'
          ? '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand/15 border border-brand/35 text-brand text-[11px] font-bold"><i class="fa-solid fa-circle-check" aria-hidden="true"></i>Підтверджено (демо)</span>'
          : nextStatus === 'pending'
            ? '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-600 dark:text-amber-300 text-[11px] font-bold"><i class="fa-regular fa-clock" aria-hidden="true"></i>Очікує підтвердження</span>'
            : '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-dark border border-subtle text-muted text-[11px] font-bold">Не підтверджено</span>';
      }
      if (verifyBtn) {
        verifyBtn.textContent = nextStatus === 'verified'
          ? 'Пошту підтверджено'
          : (nextStatus === 'pending' ? 'Надіслати ще раз' : 'Підтвердити пошту');
        verifyBtn.disabled = nextStatus === 'verified';
        verifyBtn.classList.toggle('opacity-70', nextStatus === 'verified');
        verifyBtn.classList.toggle('cursor-default', nextStatus === 'verified');
      }
      if (pendingSlot) {
        if (nextStatus === 'pending') {
          pendingSlot.innerHTML =
            '<div id="prof-pending-box" class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/35 flex flex-wrap items-center justify-between gap-2 text-[11px]">' +
              '<span class="text-ink">Демо-режим без сервера: лист із токеном імітовано локально.</span>' +
              '<button type="button" id="prof-simulate-confirm-btn" class="min-h-[32px] px-3 py-1 rounded-md bg-brand text-onbrand font-bold text-[11px] select-none">Симулювати перехід із листа</button>' +
            '</div>';
          const simBtn = document.getElementById('prof-simulate-confirm-btn');
          if (simBtn) {
            simBtn.addEventListener('click', function () {
              const cur = window.LootRadar.settings.get();
              window.LootRadar.settings.save({ digestEmail: cur.digestEmail, emailStatus: 'verified' });
              showToast('Пошту підтверджено (клієнтський демо-режим)! Розсилка готова.');
              syncEmailVerificationUI('verified');
            });
          }
        } else {
          pendingSlot.innerHTML = '';
        }
      }
      updateDigestPreview();
    }

    syncEmailVerificationUI(emailStatus);

    if (form) {
      form.addEventListener('change', function (ev) {
        if (ev.target && ev.target.id === 'prof-email') return;
        updateDigestPreview();
      });
    }

    if (emailInput) {
      emailInput.addEventListener('input', function () {
        if (emailErr) emailErr.classList.add('hidden');
        const curSt = window.LootRadar.settings.get();
        const savedEmail = curSt.digestEmail || '';
        const curStatus = curSt.emailStatus || 'unverified';
        if (curStatus !== 'unverified' && emailInput.value.trim() !== savedEmail) {
          window.LootRadar.settings.save({ digestEmail: emailInput.value.trim(), emailStatus: 'unverified' });
          syncEmailVerificationUI('unverified');
        }
      });
    }

    if (verifyBtn && emailInput) {
      verifyBtn.addEventListener('click', function () {
        const val = emailInput.value.trim();
        if (!EMAIL_REGEX.test(val)) {
          if (emailErr) {
            emailErr.textContent = 'Вкажіть коректну адресу електронної пошти (наприклад: name@gmail.com).';
            emailErr.classList.remove('hidden');
          }
          emailInput.focus();
          return;
        }
        window.LootRadar.settings.save({ digestEmail: val, emailStatus: 'pending' });
        showToast('Демо-лист підтвердження сформовано для ' + val);
        syncEmailVerificationUI('pending');
      });
    }

    const copyBtn = document.getElementById('copy-steamid-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(user.steamId).catch(function () {});
        showToast('SteamID64 скопійовано!');
      });
    }

    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        const emailVal = emailInput ? emailInput.value.trim() : '';
        if (emailVal && !EMAIL_REGEX.test(emailVal)) {
          if (emailErr) {
            emailErr.textContent = 'Вкажіть коректну адресу електронної пошти або залиште поле порожнім.';
            emailErr.classList.remove('hidden');
          }
          if (emailInput) emailInput.focus();
          return;
        }
        const curSt = window.LootRadar.settings.get();
        const nextEmailStatus = !emailVal
          ? 'unverified'
          : (emailVal === curSt.digestEmail ? curSt.emailStatus : 'unverified');
        const favs = Array.from(form.querySelectorAll('input[name="favGenre"]:checked')).map(function (el) { return el.value; });
        const draft = readDraftDigestConfig();
        const saved = window.LootRadar.settings.save({
          autoSyncWishlist: Boolean(form.querySelector('[name="autoSyncWishlist"]').checked),
          digestEmail: emailVal,
          emailStatus: nextEmailStatus,
          emailNotifyFree: draft.emailNotifyFree,
          emailNotifyHistoricalLow: draft.emailNotifyHistoricalLow,
          emailNotifyAnyDiscount: draft.emailNotifyAnyDiscount,
          minHeatScore: draft.minHeatScore,
          minDiscountPct: draft.minDiscountPct,
          excludeFakeDiscounts: draft.excludeFakeDiscounts,
          alertFrequency: form.querySelector('[name="alertFrequency"]').value,
          favoriteGenres: favs
        });
        const note = document.getElementById('prof-saved-note');
        if (note) note.textContent = 'Збережено о ' + saved.savedAt;
        showToast('Налаштування профілю й Email-розсилки збережено!');
        updateDigestPreview();
      });
    }

    const resetBtn = document.getElementById('reset-demo-data-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        window.LootRadar.resetDemoData();
        showToast('Локальні демо-дані скинуто.');
        renderProfilePage();
      });
    }
  }

  function renderProfileToggle(name, label, sub, checked) {
    return (
      '<label class="lr-toggle-card flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-dark border border-subtle cursor-pointer">' +
        '<div><span class="block text-xs sm:text-sm font-semibold text-ink">' + escapeHtml(label) + '</span><span class="block text-[11px] text-muted">' + escapeHtml(sub) + '</span></div>' +
        '<input type="checkbox" name="' + name + '" class="peer sr-only"' + (checked ? ' checked' : '') + '>' +
        '<span class="lr-toggle-box w-11 h-6 rounded-full bg-surface border border-subtle relative transition-colors shrink-0 flex items-center px-0.5">' +
          '<span class="w-4 h-4 rounded-full bg-muted transition-transform"></span>' +
        '</span>' +
      '</label>'
    );
  }

  // ==========================================================================
  // 7. МОДАЛЬНІ ВІКНА (Steam Auth Modal, Legal Modal) ТА МЕДІА (Typed + Video)
  // ==========================================================================

  window.openSteamLoginModal = function (afterRoute) {
    pendingAuthRoute = afterRoute || null;
    const modal = document.getElementById('steam-login-modal');
    if (modal && typeof modal.showModal === 'function') modal.showModal();
  };

  window.closeSteamLoginModal = function () {
    pendingWishlistGameId = null;
    const modal = document.getElementById('steam-login-modal');
    if (modal && typeof modal.close === 'function') modal.close();
  };

  window.loginAsDemoStub = function () {
    const wlId = pendingWishlistGameId;
    pendingWishlistGameId = null;
    window.LootRadar.auth.login();
    window.closeSteamLoginModal();
    let wlNote = '';
    if (wlId && !window.LootRadar.wishlist.has(wlId)) {
      window.LootRadar.wishlist.add(wlId);
      wlNote = ' Гру додано до Списку бажаного!';
    }
    syncHeaderUI();
    syncAllWishlistButtons();
    showToast('Вхід через Steam OpenID виконано (StalkerGhost_UA)!' + wlNote);
    if (pendingAuthRoute) {
      const target = pendingAuthRoute;
      pendingAuthRoute = null;
      navigateTo(target);
    } else {
      handleRouteChange();
    }
  };

  window.handleLogoutSite = function () {
    window.LootRadar.auth.logout();
    syncHeaderUI();
    syncAllWishlistButtons();
    showToast('Ви вийшли з облікового запису.');
    handleRouteChange();
  };

  const LEGAL_DOCS = {
    terms: {
      title: 'Умови використання (/terms)',
      html: '<p>LootRadar — навчальний некомерційний MVP-агрегатор інформації про знижки, історичні мінімуми та роздачі у Steam.</p><p>Усі ціни у гривнях (UAH) та 5-річна історія цін у файлі <code>assets/data/games.json</code> надаються в інформаційно-аналітичних цілях. Покупка ігор здійснюється виключно на офіційному майданчику Steam (store.steampowered.com).</p>'
    },
    privacy: {
      title: 'Політика конфіденційності (/privacy)',
      html: '<p>LootRadar поважає вашу приватність: платформа не має стороннього бекенду збирання персональних даних і не передає ваші дані третім особам.</p><p>Обрана тема (Dark/Light), Wishlist, пресети фільтрів, оцінки Heat-Score та налаштування Email-розсилки зберігаються локально виключно у <code>localStorage</code> вашого браузера. Ви можете очистити їх у будь-який момент у розділі «Профіль».</p>'
    },
    guidelines: {
      title: 'Правила спільноти (/guidelines)',
      html: '<p>Обговорення пропозицій локалізовано на сторінках відповідних ігор для максимальної корисності.</p><p>Заборонено публікацію спаму, фішингових та обфускованих посилань (наприклад, <code>w w w</code>, <code>[.]</code>, <code>hxxp</code>) — такі повідомлення автоматично блокуються антиспам-фільтром. Коментарі, що отримали 3 і більше скарг спільноти, автоматично приховуються механізмом soft-hide.</p>'
    }
  };

  window.openLegalModal = function (key) {
    const doc = LEGAL_DOCS[key] || LEGAL_DOCS.terms;
    const modal = document.getElementById('legal-modal');
    const titleEl = document.getElementById('legal-modal-title');
    const bodyEl = document.getElementById('legal-modal-body');
    if (titleEl) titleEl.textContent = doc.title;
    if (bodyEl) bodyEl.innerHTML = doc.html;
    if (modal && typeof modal.showModal === 'function') modal.showModal();
  };

  window.closeLegalModal = function () {
    const modal = document.getElementById('legal-modal');
    if (modal && typeof modal.close === 'function') modal.close();
  };

  function initHeroEffects() {
    // Typed.js (CDN) з повагою до prefers-reduced-motion
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!typedInitialized && !prefersReduced && typeof Typed !== 'undefined') {
      const target = document.getElementById('typed-text');
      if (target) {
        typedInitialized = true;
        target.textContent = '';
        new Typed('#typed-text', {
          strings: [
            'Повний контроль цін, розумні алерти та живі думки спільноти.',
            '5-річна історія цін 540+ ігор, видань, DLC і бандлів Steam.',
            '100% безкоштовні роздачі з живим таймером та .ics календарем.',
            'Детектор фейкових знижок і точний планувальник бюджету Sale.'
          ],
          typeSpeed: 42,
          backSpeed: 24,
          backDelay: 2400,
          startDelay: 400,
          smartBackspace: true,
          loop: true
        });
      }
    }
  }

  // ==========================================================================
  // 8. ГЛОБАЛЬНІ СЛУХАЧІ ТА ЗАПУСК ДОДАТКУ (Async Fetch API Bootstrap)
  // ==========================================================================

  function bindGlobalEvents() {
    // Мобільне меню
    const mobBtn = document.getElementById('mobile-menu-btn');
    const mobNav = document.getElementById('mobile-nav');
    if (mobBtn && mobNav) {
      mobBtn.addEventListener('click', function () {
        const hidden = mobNav.classList.toggle('hidden');
        mobBtn.setAttribute('aria-expanded', String(!hidden));
      });
    }

    // Hero кнопка роздач + мобільний перемикач розширених фільтрів на #/deals
    const metricFreeBtn = document.getElementById('hero-metric-free-btn');
    if (metricFreeBtn) {
      metricFreeBtn.addEventListener('click', function () {
        scrollToHomeSection('free-hub-section');
      });
    }

    const toggleMobFiltersBtn = document.getElementById('toggle-mobile-filters-btn');
    if (toggleMobFiltersBtn) {
      toggleMobFiltersBtn.addEventListener('click', function () {
        const extra = document.getElementById('deals-extra-filters');
        const selects = document.getElementById('deals-selects-row');
        const presets = document.getElementById('deals-presets-row');
        const expanded = toggleMobFiltersBtn.getAttribute('aria-expanded') === 'true';
        const next = !expanded;
        toggleMobFiltersBtn.setAttribute('aria-expanded', String(next));
        toggleMobFiltersBtn.classList.toggle('border-brand', next);
        if (extra) {
          extra.classList.toggle('hidden', !next);
          extra.classList.toggle('block', next);
        }
        if (selects) {
          selects.classList.toggle('hidden', !next);
          selects.classList.toggle('grid', next);
        }
        if (presets) {
          presets.classList.toggle('hidden', !next);
          presets.classList.toggle('flex', next);
        }
      });
    }

    const heroSyncBtn = document.getElementById('hero-steam-sync-btn');
    if (heroSyncBtn) {
      heroSyncBtn.addEventListener('click', function () {
        if (window.LootRadar.auth.isLoggedIn()) navigateTo('#/wishlist');
        else window.openSteamLoginModal('#/wishlist');
      });
    }

    // Фільтри на Головній
    const filterForm = document.getElementById('catalog-filter-form');
    let sliderDebounce = null;
    if (filterForm) {
      filterForm.addEventListener('change', function (ev) {
        if (ev.target && ev.target.id === 'price-slider') {
          if (sliderDebounce) {
            clearTimeout(sliderDebounce);
            sliderDebounce = null;
          }
          updatePriceSliderVisual(ev.target);
          visibleFeedCount = PAGE_SIZE;
          renderHomeFeed();
          return;
        }
        visibleFeedCount = PAGE_SIZE;
        renderHomeFeed();
      });
      const slider = document.getElementById('price-slider');
      if (slider) {
        updatePriceSliderVisual(slider);
        slider.addEventListener('input', function () {
          updatePriceSliderVisual(slider);
          if (sliderDebounce) clearTimeout(sliderDebounce);
          sliderDebounce = setTimeout(function () {
            sliderDebounce = null;
            visibleFeedCount = PAGE_SIZE;
            renderHomeFeed();
          }, 70);
        });
      }
    }

    // Слухачі перемикача пріоритету ранжування (Цифри вигоди / Баланс / Думка гравців)
    document.querySelectorAll('input[name="rank_mode"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        try { localStorage.setItem('lootradar_rank_mode', radio.value); } catch (e) {}
        const sortSel = document.getElementById('filter-sort');
        if (sortSel && sortSel.value !== 'popular') sortSel.value = 'popular';
        visibleFeedCount = PAGE_SIZE;
        renderHomeFeed();
      });
    });

    // Скидання фільтрів
    function resetAllFilters() {
      const allRadio = document.querySelector('input[name="filter_type"][value="all"]');
      if (allRadio) allRadio.checked = true;
      ['filter-genre', 'filter-platform'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      const md = document.getElementById('filter-min-discount');
      if (md) md.value = '0';
      const st = document.getElementById('filter-sort');
      if (st) st.value = 'popular';
      const sl = document.getElementById('price-slider');
      if (sl) {
        sl.value = '2000';
        updatePriceSliderVisual(sl);
      }
      currentRoute.query.q = '';
      ['global-search', 'mobile-global-search'].forEach(function (id) {
        const inp = document.getElementById(id);
        if (inp) inp.value = '';
      });
      visibleFeedCount = PAGE_SIZE;
      renderHomeFeed();
    }

    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
    const emptyResetBtn = document.getElementById('empty-reset-btn');
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

    // Збереження пресету фільтрів
    const savePresetBtn = document.getElementById('save-preset-btn');
    if (savePresetBtn) {
      savePresetBtn.addEventListener('click', function () {
        const filters = getFilterStateFromForm();
        const autoName =
          (filters.genre ? filters.genre : (filters.type !== 'all' ? filters.type : 'Підбірка')) +
          (filters.maxPrice < 2000 ? ' ≤ ' + filters.maxPrice + '₴' : '');
        window.LootRadar.presets.save(autoName, filters);
        renderSavedPresets();
        showToast('Пресет «' + autoName + '» збережено в localStorage!');
      });
    }

    // Делегування кліків: Wishlist серця, пресети, чіпи, .ics завантаження
    document.addEventListener('click', function (ev) {
      const wlBtn = ev.target.closest('[data-wl-toggle]');
      if (wlBtn) {
        ev.preventDefault();
        ev.stopPropagation();
        const id = wlBtn.getAttribute('data-wl-toggle');
        if (!window.LootRadar.auth.isLoggedIn()) {
          pendingWishlistGameId = id;
          showToast('Увійдіть через Steam, щоб додавати ігри до Списку бажаного.');
          window.openSteamLoginModal();
          return;
        }
        const added = window.LootRadar.wishlist.toggle(id);
        showToast(added ? 'Гру додано до Списку бажаного!' : 'Гру прибрано зі Списку бажаного.');
        syncHeaderUI();
        syncAllWishlistButtons();
        return;
      }

      const icsBtn = ev.target.closest('[data-download-ics]');
      if (icsBtn) {
        const g = window.LootRadar.data.getById(icsBtn.getAttribute('data-download-ics'));
        if (g) {
          downloadICS(g);
          showToast('Календарне нагадування (.ics) завантажено!');
        }
        return;
      }

      const applyPresetBtn = ev.target.closest('[data-apply-preset]');
      if (applyPresetBtn) {
        const pId = applyPresetBtn.getAttribute('data-apply-preset');
        const preset = window.LootRadar.presets.getAll().find(function (p) { return p.id === pId; });
        if (preset) {
          applyQueryToFilterForm(preset.filters);
          visibleFeedCount = PAGE_SIZE;
          renderHomeFeed();
          showToast('Застосовано пресет «' + preset.name + '»');
        }
        return;
      }

      const delPresetBtn = ev.target.closest('[data-del-preset]');
      if (delPresetBtn) {
        window.LootRadar.presets.remove(delPresetBtn.getAttribute('data-del-preset'));
        renderSavedPresets();
        return;
      }

      const clearChip = ev.target.closest('[data-clear-chip]');
      if (clearChip) {
        const field = clearChip.getAttribute('data-clear-chip');
        if (field === 'q') {
          currentRoute.query.q = '';
          ['global-search', 'mobile-global-search'].forEach(function (id) {
            const inp = document.getElementById(id);
            if (inp) inp.value = '';
          });
        }
        else if (field === 'type') document.querySelector('input[name="filter_type"][value="all"]').checked = true;
        else if (field === 'genre') document.getElementById('filter-genre').value = '';
        else if (field === 'platform') document.getElementById('filter-platform').value = '';
        else if (field === 'minDiscount') document.getElementById('filter-min-discount').value = '0';
        else if (field === 'maxPrice') {
          const sl = document.getElementById('price-slider');
          if (sl) {
            sl.value = '2000';
            updatePriceSliderVisual(sl);
          }
        }
        visibleFeedCount = PAGE_SIZE;
        renderHomeFeed();
      }
    });

    // Кнопка "Завантажити ще"
    const loadMoreBtn = document.getElementById('load-more-deals-btn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        visibleFeedCount += PAGE_SIZE;
        renderHomeFeed();
      });
    }

    // Повторна спроба завантаження JSON при помилці
    const retryBtn = document.getElementById('db-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', bootstrapData);
    }

    // Ре-рендер графіка Chart.js при перемиканні Dark/Light теми!
    window.addEventListener('lootradar:theme_changed', function () {
      if (currentRoute.name === 'game' && currentRoute.param && window.LootRadar.data.isReady()) {
        const g = window.LootRadar.data.getById(currentRoute.param);
        if (g) renderPriceHistoryChart(g, activeChartRange);
      }
    });

    window.addEventListener('lootradar:wishlist_changed', function () {
      syncHeaderUI();
      syncAllWishlistButtons();
    });
    window.addEventListener('lootradar:auth_changed', syncHeaderUI);
    window.addEventListener('hashchange', handleRouteChange);
  }

  async function bootstrapData() {
    const errBanner = document.getElementById('db-error-banner');
    const errText = document.getElementById('db-error-text');
    try {
      if (errBanner) errBanner.classList.add('hidden');
      await window.LootRadar.data.load();
      populateGenreSelect();
      updateHeroMetrics();
      renderSavedPresets();
      renderBestDealsCarousel();
      renderFreeHub();
      syncHeaderUI();
      handleRouteChange();
    } catch (err) {
      if (errBanner) errBanner.classList.remove('hidden');
      if (errText) {
        errText.textContent = 'Помилка Fetch API при завантаженні JSON-бази (' + err.message + '). Переконайтеся, що сайт відкрито через HTTP/HTTPS-сервер.';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindGlobalEvents();
    initGlobalSearch();
    syncHeaderUI();
    initHeroEffects();
    handleRouteChange();
    bootstrapData();
  });
})();
