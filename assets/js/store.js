/**
 * LootRadar — Асинхронне сховище даних (Fetch API + JSON) та клієнтський стан (LocalStorage)
 * Завантажує assets/data/games.json (540+ позицій з 5-річною історією цін)
 * і assets/data/community.json, керує авторизацією, Wishlist із цільовими цінами,
 * збереженими пресетами фільтрів, репутацією та антиспам-обговореннями.
 */
(function () {
  'use strict';

  const KEYS = Object.freeze({
    AUTH: 'lootradar_steam_user',
    WISHLIST: 'lootradar_wishlist_v2',
    LEGACY_WISHLIST: 'lootradar_wishlist',
    SETTINGS: 'lootradar_user_settings',
    PRESETS: 'lootradar_filter_presets',
    COMMUNITY: 'lootradar_community_v2',
    ACTIVITY: 'lootradar_user_activity'
  });

  const DEFAULT_USER_PROFILE = Object.freeze({
    steamId: '76561198089421804',
    personaName: 'StalkerGhost_UA',
    avatar: 'assets/icons/icon_profile.svg',
    steamLevel: 48,
    reputation: 480,
    memberSince: '2024-09-14',
    email: 'stalkerghost.ua@example.com',
    openIdVerified: true
  });

  const DEFAULT_SETTINGS = Object.freeze({
    autoSyncWishlist: true,
    alertTargetPrice: true,
    alertHistoricalLowOnly: false,
    notifyEmail: true,
    notifyInApp: true,
    notifyTelegram: false,
    alertFrequency: 'instant',
    region: 'Україна — UAH (₴)',
    language: 'Українська',
    favoriteGenres: ['RPG', 'Survival', 'Metroidvania', 'Roguelike'],
    savedAt: null
  });

  const DEFAULT_WISHLIST_ENTRIES = Object.freeze([
    { id: 'cyberpunk', targetPrice: 500, addedAt: '2026-11-18' },
    { id: 'stalker2', targetPrice: 1200, addedAt: '2026-11-24' },
    { id: 'baldursgate3', targetPrice: 1150, addedAt: '2026-12-01' },
    { id: 'witcher3', targetPrice: 160, addedAt: '2026-12-03' },
    { id: 'hollowknight', targetPrice: 120, addedAt: '2026-12-04' }
  ]);

  // Патерни виявлення обфускованих або спам-посилань (User Story #4, ЛР № 1)
  const SPAM_PATTERNS = [
    /\bw\s*w\s*w\b/i,
    /\bhxxps?\b/i,
    /\[\s*\.\s*\]/,
    /\(\s*\.\s*\)/,
    /\b(?:bit\.ly|tinyurl\.com|t\.me|free-steam-keys|steamgift-claim|csgo-skins-free|keydrop-bonus)\b/i,
    /\bt\s*\.\s*me\b/i
  ];

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // ignore quota errors
    }
  }

  // Кеш завантажених JSON-даних
  let dbLoadPromise = null;
  let allItems = [];
  let gamesOnly = [];
  let itemsById = new Map();
  let editionsByParent = new Map();
  let dlcsByParent = new Map();
  let eventLabels = {};
  let baseCommunityThreads = {};
  let dbMetadata = { version: '2.0.0', updatedAt: '2026-12-09T15:00:00+02:00', totalCount: 0 };

  function hydrateGame(raw, labels) {
    const appId = raw.steamAppId;
    const steamCover = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/' + appId + '/header.jpg';
    const cover = raw.cover || steamCover;
    const uaText = raw.uaLoc ? ' Повна підтримка української локалізації.' : '';
    const history = Array.isArray(raw.priceHistory)
      ? raw.priceHistory.map(function (pt) {
          return {
            date: pt[0],
            price: pt[1],
            event: labels[pt[2]] || pt[2]
          };
        })
      : [];

    return {
      id: raw.id,
      steamAppId: appId,
      title: raw.title,
      kind: raw.kind || 'game',
      parentId: raw.parentId || null,
      editionLabel: raw.editionLabel || null,
      developer: raw.developer || 'Steam Developer',
      releaseYear: raw.releaseYear || 2023,
      genre: raw.genre || 'Action',
      tags: Array.isArray(raw.tags) ? raw.tags : [raw.genre || 'Steam'],
      platforms: Array.isArray(raw.platforms) ? raw.platforms : ['win'],
      steamDeck: raw.steamDeck || 'Playable',
      uaLoc: Boolean(raw.uaLoc),
      steamRating: Number(raw.steamRating) || 88,
      reviewCount: Number(raw.reviewCount) || 5000,
      basePrice: Number(raw.basePrice) || 0,
      currentPrice: Number(raw.currentPrice) || 0,
      discountPct: Number(raw.discountPct) || 0,
      isFree: Boolean(raw.isFree),
      freeUntil: raw.freeUntil || null,
      freeNote: raw.freeNote || null,
      isHistoricalLow: Boolean(raw.isHistoricalLow),
      historicalLow: raw.historicalLow || { price: raw.currentPrice, discountPct: raw.discountPct, date: '2026-12-01' },
      fakeDiscountFlag: Boolean(raw.fakeDiscountFlag),
      fakeDiscountNote: raw.fakeDiscountNote || null,
      sales: raw.sales,
      priceDecay: raw.priceDecay || { dropsEachSale: false, stepPct: 0, floorPrice: null },
      priceHistory: history,
      heatScore: raw.heatScore || { worthIt: 65, doubtful: 8, skip: 4 },
      cover: cover,
      steamCover: steamCover,
      steamUrl: 'https://store.steampowered.com/app/' + appId + '/',
      description:
        raw.title +
        ' (' +
        (raw.releaseYear || 2023) +
        ') від ' +
        (raw.developer || 'Steam Developer') +
        ' у жанрі ' +
        (raw.genre || 'Action') +
        '. Моніторинг регіональної ціни Steam (UAH), 5-річна історія знижок та верифікація Historical Low на LootRadar.' +
        uaText,
      aliases: Array.isArray(raw.aliases) ? raw.aliases : []
    };
  }

  async function fetchJsonStrict(url) {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error('HTTP ' + response.status + ' при завантаженні ' + url);
    }
    return response.json();
  }

  function indexHydratedItems(list) {
    allItems = list;
    gamesOnly = [];
    itemsById = new Map();
    editionsByParent = new Map();
    dlcsByParent = new Map();

    list.forEach(function (item) {
      itemsById.set(item.id, item);
      if (item.kind === 'game') {
        gamesOnly.push(item);
      } else if (item.kind === 'edition' && item.parentId) {
        if (!editionsByParent.has(item.parentId)) editionsByParent.set(item.parentId, []);
        editionsByParent.get(item.parentId).push(item);
      } else if (item.kind === 'dlc' && item.parentId) {
        if (!dlcsByParent.has(item.parentId)) dlcsByParent.set(item.parentId, []);
        dlcsByParent.get(item.parentId).push(item);
      }
    });

    // Сумісність із віджетом калькулятора (widget.js)
    window.LOOTRADAR_GAMES_DB = allItems;
    window.dispatchEvent(new CustomEvent('lootradar:db_ready', { detail: { total: allItems.length } }));
  }

  async function loadDatabase() {
    if (dbLoadPromise) return dbLoadPromise;

    dbLoadPromise = (async function () {
      try {
        const results = await Promise.all([
          fetchJsonStrict('assets/data/games.json'),
          fetchJsonStrict('assets/data/community.json').catch(function () {
            return {};
          })
        ]);
        const gamesPayload = results[0];
        baseCommunityThreads = results[1] || {};
        eventLabels = gamesPayload.eventLabels || {};
        dbMetadata = {
          version: gamesPayload.version || '2.0.0',
          updatedAt: gamesPayload.updatedAt || new Date().toISOString(),
          totalCount: Array.isArray(gamesPayload.games) ? gamesPayload.games.length : 0
        };
        const hydrated = (gamesPayload.games || []).map(function (raw) {
          return hydrateGame(raw, eventLabels);
        });
        indexHydratedItems(hydrated);
        return hydrated;
      } catch (err) {
        dbLoadPromise = null;
        throw err;
      }
    })();

    return dbLoadPromise;
  }

  // --- Авторизація ---
  const auth = {
    isLoggedIn: function () {
      return localStorage.getItem(KEYS.AUTH) !== null;
    },
    getUser: function () {
      return safeReadJSON(KEYS.AUTH, null);
    },
    login: function (customUser) {
      const profile = Object.assign({}, DEFAULT_USER_PROFILE, customUser || {});
      safeWriteJSON(KEYS.AUTH, profile);
      window.dispatchEvent(new CustomEvent('lootradar:auth_changed', { detail: { user: profile } }));
      return profile;
    },
    logout: function () {
      try {
        localStorage.removeItem(KEYS.AUTH);
      } catch (e) {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('lootradar:auth_changed', { detail: { user: null } }));
    }
  };

  // --- Wishlist із цільовими цінами ---
  function readWishlistRaw() {
    let entries = safeReadJSON(KEYS.WISHLIST, null);
    if (!Array.isArray(entries)) {
      // Міграція зі старого формату, якщо він існує
      const legacy = safeReadJSON(KEYS.LEGACY_WISHLIST, null);
      if (Array.isArray(legacy) && legacy.length > 0) {
        entries = legacy.map(function (g) {
          return {
            id: g.id,
            targetPrice: Math.max(20, Math.round((g.currentPrice || 500) * 0.95)),
            addedAt: '2026-12-01'
          };
        });
      } else {
        entries = DEFAULT_WISHLIST_ENTRIES.map(function (e) {
          return Object.assign({}, e);
        });
      }
      safeWriteJSON(KEYS.WISHLIST, entries);
    }
    return entries;
  }

  const wishlist = {
    getEntries: function () {
      return readWishlistRaw();
    },
    getAll: function () {
      return readWishlistRaw().map(function (entry) {
        const game = itemsById.get(entry.id);
        if (game) {
          return Object.assign({}, game, {
            targetPrice: entry.targetPrice,
            addedAt: entry.addedAt,
            targetReached: game.currentPrice <= entry.targetPrice
          });
        }
        return {
          id: entry.id,
          title: entry.id,
          currentPrice: entry.targetPrice || 0,
          basePrice: entry.targetPrice || 0,
          discountPct: 0,
          targetPrice: entry.targetPrice || 0,
          addedAt: entry.addedAt || '2026-12-01',
          targetReached: false
        };
      });
    },
    getCount: function () {
      return readWishlistRaw().length;
    },
    has: function (id) {
      return readWishlistRaw().some(function (e) {
        return e.id === id;
      });
    },
    add: function (id, targetPrice) {
      const entries = readWishlistRaw();
      if (entries.some(function (e) { return e.id === id; })) return;
      const game = itemsById.get(id);
      const defaultTarget = typeof targetPrice === 'number'
        ? targetPrice
        : (game ? Math.max(0, Math.round(game.currentPrice * 0.9)) : 300);
      entries.unshift({
        id: id,
        targetPrice: defaultTarget,
        addedAt: new Date().toISOString().slice(0, 10)
      });
      safeWriteJSON(KEYS.WISHLIST, entries);
      window.dispatchEvent(new CustomEvent('lootradar:wishlist_changed', { detail: { count: entries.length } }));
    },
    remove: function (id) {
      const entries = readWishlistRaw().filter(function (e) {
        return e.id !== id;
      });
      safeWriteJSON(KEYS.WISHLIST, entries);
      window.dispatchEvent(new CustomEvent('lootradar:wishlist_changed', { detail: { count: entries.length } }));
    },
    toggle: function (idOrObj) {
      const id = typeof idOrObj === 'string' ? idOrObj : (idOrObj && idOrObj.id);
      if (!id) return false;
      if (this.has(id)) {
        this.remove(id);
        return false;
      }
      this.add(id);
      return true;
    },
    setTargetPrice: function (id, price) {
      const clean = Math.max(0, Math.min(10000, Math.round(Number(price) || 0)));
      const entries = readWishlistRaw().map(function (e) {
        if (e.id === id) return Object.assign({}, e, { targetPrice: clean });
        return e;
      });
      safeWriteJSON(KEYS.WISHLIST, entries);
      window.dispatchEvent(new CustomEvent('lootradar:wishlist_changed', { detail: { count: entries.length } }));
    }
  };

  // --- Налаштування користувача ---
  const settings = {
    get: function () {
      return Object.assign({}, DEFAULT_SETTINGS, safeReadJSON(KEYS.SETTINGS, {}));
    },
    save: function (patch) {
      const next = Object.assign({}, this.get(), patch || {}, {
        savedAt: new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })
      });
      safeWriteJSON(KEYS.SETTINGS, next);
      window.dispatchEvent(new CustomEvent('lootradar:settings_changed', { detail: next }));
      return next;
    }
  };

  // --- Збережені пресети фільтрів ---
  const presets = {
    getAll: function () {
      const list = safeReadJSON(KEYS.PRESETS, null);
      if (Array.isArray(list)) return list;
      const defaults = [
        {
          id: 'preset-hl-budget',
          name: 'Historical Low до 300 ₴',
          filters: { type: 'historical-low', genre: '', platform: '', minDiscount: 50, maxPrice: 300, sort: 'discount' }
        },
        {
          id: 'preset-deck-rpg',
          name: 'Steam Deck RPG',
          filters: { type: 'steam-deck', genre: 'RPG', platform: '', minDiscount: 0, maxPrice: 1500, sort: 'rating' }
        }
      ];
      safeWriteJSON(KEYS.PRESETS, defaults);
      return defaults;
    },
    save: function (name, filters) {
      const list = this.getAll();
      const item = {
        id: 'preset-' + Date.now(),
        name: String(name || 'Мій фільтр').trim().slice(0, 42),
        filters: Object.assign({}, filters)
      };
      list.unshift(item);
      safeWriteJSON(KEYS.PRESETS, list.slice(0, 8));
      return item;
    },
    remove: function (id) {
      const list = this.getAll().filter(function (p) { return p.id !== id; });
      safeWriteJSON(KEYS.PRESETS, list);
    }
  };

  // --- Спільнота (Heat-Score, Коментарі, Антиспам, Репорти + Soft-Hide) ---
  function readCommunityState() {
    return Object.assign(
      { votes: {}, commentsByGame: {}, upvotedComments: {}, reportedComments: {} },
      safeReadJSON(KEYS.COMMUNITY, {})
    );
  }

  function recordActivity(entry) {
    const list = safeReadJSON(KEYS.ACTIVITY, []);
    list.unshift(Object.assign({ at: new Date().toISOString() }, entry));
    safeWriteJSON(KEYS.ACTIVITY, list.slice(0, 30));
  }

  const community = {
    checkSpamOrObfuscatedLink: function (text) {
      const clean = String(text || '');
      for (let i = 0; i < SPAM_PATTERNS.length; i += 1) {
        if (SPAM_PATTERNS[i].test(clean)) {
          return true;
        }
      }
      return false;
    },
    getHeatScore: function (game) {
      const st = readCommunityState();
      const userVote = st.votes[game.id] || null;
      let worthIt = (game.heatScore && game.heatScore.worthIt) || 50;
      let doubtful = (game.heatScore && game.heatScore.doubtful) || 8;
      let skip = (game.heatScore && game.heatScore.skip) || 4;
      if (userVote === 'worthIt') worthIt += 1;
      if (userVote === 'doubtful') doubtful += 1;
      if (userVote === 'skip') skip += 1;
      const total = Math.max(1, worthIt + doubtful + skip);
      return {
        worthIt: worthIt,
        doubtful: doubtful,
        skip: skip,
        total: total,
        worthPct: Math.round((worthIt / total) * 100),
        doubtfulPct: Math.round((doubtful / total) * 100),
        skipPct: Math.max(0, 100 - Math.round((worthIt / total) * 100) - Math.round((doubtful / total) * 100)),
        userVote: userVote
      };
    },
    vote: function (gameId, choice) {
      if (!auth.isLoggedIn()) return { ok: false, reason: 'auth' };
      if (!['worthIt', 'doubtful', 'skip'].includes(choice)) return { ok: false, reason: 'invalid' };
      const st = readCommunityState();
      const prev = st.votes[gameId];
      if (prev === choice) {
        delete st.votes[gameId];
      } else {
        st.votes[gameId] = choice;
        const g = itemsById.get(gameId);
        recordActivity({
          type: 'vote',
          gameId: gameId,
          gameTitle: g ? g.title : gameId,
          choice: choice
        });
      }
      safeWriteJSON(KEYS.COMMUNITY, st);
      return { ok: true, choice: st.votes[gameId] || null };
    },
    getComments: function (gameId) {
      const st = readCommunityState();
      const base = Array.isArray(baseCommunityThreads[gameId]) ? baseCommunityThreads[gameId] : [];
      const custom = Array.isArray(st.commentsByGame[gameId]) ? st.commentsByGame[gameId] : [];
      const merged = custom.concat(base).map(function (c) {
        const upDelta = st.upvotedComments[c.id] ? 1 : 0;
        const repDelta = st.reportedComments[c.id] ? Number(st.reportedComments[c.id]) : 0;
        const totalReports = (c.reports || 0) + repDelta;
        return Object.assign({}, c, {
          upvotes: (c.upvotes || 0) + upDelta,
          userUpvoted: Boolean(st.upvotedComments[c.id]),
          reports: totalReports,
          softHidden: totalReports >= 3
        });
      });
      return merged;
    },
    addComment: function (gameId, rawText) {
      if (!auth.isLoggedIn()) return { ok: false, reason: 'auth', message: 'Увійдіть через Steam, щоб коментувати.' };
      const text = String(rawText || '').trim();
      if (text.length < 8) {
        return { ok: false, reason: 'short', message: 'Коментар повинен містити щонайменше 8 символів.' };
      }
      if (text.length > 600) {
        return { ok: false, reason: 'long', message: 'Максимальна довжина коментаря — 600 символів.' };
      }
      if (this.checkSpamOrObfuscatedLink(text)) {
        return {
          ok: false,
          reason: 'moderation',
          message: 'Виявлено підозріле або обфусковане посилання (w w w / [.] / hxxp). Повідомлення відправлено на премодерацію.'
        };
      }
      const user = auth.getUser();
      const st = readCommunityState();
      if (!Array.isArray(st.commentsByGame[gameId])) st.commentsByGame[gameId] = [];
      const newComment = {
        id: 'c-user-' + Date.now(),
        author: user.personaName,
        reputation: user.reputation || 480,
        badge: (user.reputation || 0) >= 400 ? 'Ветеран радару' : 'Учасник спільноти',
        createdAt: new Date().toISOString(),
        text: text,
        upvotes: 1,
        pinned: false,
        reports: 0
      };
      st.commentsByGame[gameId].unshift(newComment);
      safeWriteJSON(KEYS.COMMUNITY, st);
      const g = itemsById.get(gameId);
      recordActivity({
        type: 'comment',
        gameId: gameId,
        gameTitle: g ? g.title : gameId,
        snippet: text.slice(0, 90)
      });
      return { ok: true, comment: newComment };
    },
    toggleUpvote: function (commentId) {
      const st = readCommunityState();
      if (st.upvotedComments[commentId]) {
        delete st.upvotedComments[commentId];
      } else {
        st.upvotedComments[commentId] = true;
      }
      safeWriteJSON(KEYS.COMMUNITY, st);
      return Boolean(st.upvotedComments[commentId]);
    },
    reportComment: function (commentId) {
      const st = readCommunityState();
      const cur = Number(st.reportedComments[commentId] || 0);
      st.reportedComments[commentId] = cur + 1;
      safeWriteJSON(KEYS.COMMUNITY, st);
      return st.reportedComments[commentId];
    },
    getActivity: function () {
      return safeReadJSON(KEYS.ACTIVITY, []);
    }
  };

  window.LootRadar = {
    data: {
      load: loadDatabase,
      isReady: function () { return allItems.length > 0; },
      getAll: function () { return allItems; },
      getGamesOnly: function () { return gamesOnly; },
      getById: function (id) { return itemsById.get(id) || null; },
      getEditions: function (parentId) { return editionsByParent.get(parentId) || []; },
      getDlcs: function (parentId) { return dlcsByParent.get(parentId) || []; },
      getRelated: function (game, limit) {
        const max = limit || 4;
        if (!game) return gamesOnly.slice(0, max);
        const primaryTag = (game.tags && game.tags[0]) ? game.tags[0].toLowerCase() : '';
        const candidates = gamesOnly.filter(function (g) {
          return g.id !== game.id && (
            (g.tags || []).some(function (t) { return t.toLowerCase() === primaryTag; }) ||
            g.genre === game.genre
          );
        });
        candidates.sort(function (a, b) {
          return (b.isHistoricalLow ? 10 : 0) + b.steamRating - ((a.isHistoricalLow ? 10 : 0) + a.steamRating);
        });
        return candidates.slice(0, max);
      },
      getStats: function () {
        let hlCount = 0;
        let freeCount = 0;
        let fakeCount = 0;
        let uaCount = 0;
        gamesOnly.forEach(function (g) {
          if (g.isHistoricalLow) hlCount += 1;
          if (g.isFree) freeCount += 1;
          if (g.fakeDiscountFlag) fakeCount += 1;
          if (g.uaLoc) uaCount += 1;
        });
        return {
          totalItems: allItems.length,
          gamesCount: gamesOnly.length,
          historicalLowCount: hlCount,
          freeCount: freeCount,
          fakeDiscountCount: fakeCount,
          uaLocCount: uaCount,
          updatedAt: dbMetadata.updatedAt
        };
      },
      getGenres: function () {
        const set = new Set();
        gamesOnly.forEach(function (g) {
          (g.tags || []).forEach(function (t) {
            if (t && t.length >= 2) set.add(t);
          });
        });
        return Array.from(set).sort(function (a, b) { return a.localeCompare(b); });
      }
    },
    auth: auth,
    wishlist: wishlist,
    settings: settings,
    presets: presets,
    community: community,
    resetDemoData: function () {
      Object.values(KEYS).forEach(function (k) {
        try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
      });
      window.dispatchEvent(new CustomEvent('lootradar:auth_changed'));
      window.dispatchEvent(new CustomEvent('lootradar:wishlist_changed', { detail: { count: wishlist.getCount() } }));
    }
  };
})();
