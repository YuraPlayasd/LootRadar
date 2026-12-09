/**
 * LootRadar — Менеджер тем оформлення (Dark Emerald / Light White-Orange)
 * Зберігає вибір користувача в localStorage, керує класом Tailwind `dark:`
 * та автоматично синхронізує всі тематичні SVG-іконки, логотип і банер.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'lootradar_theme';
  const TOGGLE_COOLDOWN_MS = 160;
  let activeMode = 'dark';
  let lastToggleAt = 0;
  let raf1 = 0;
  let raf2 = 0;
  let faviconTimer = 0;

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {
      // ignore storage errors
    }
    return 'dark';
  }

  function applyTheme(theme, persist) {
    const mode = theme === 'light' ? 'light' : 'dark';
    activeMode = mode;
    const root = document.documentElement;

    if (raf1) cancelAnimationFrame(raf1);
    if (raf2) cancelAnimationFrame(raf2);
    root.classList.add('theme-switching');
    root.classList.toggle('dark', mode === 'dark');
    root.setAttribute('data-theme', mode);

    raf1 = requestAnimationFrame(function () {
      raf1 = 0;
      raf2 = requestAnimationFrame(function () {
        raf2 = 0;
        root.classList.remove('theme-switching');
      });
    });

    if (persist !== false) {
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch (e) {
        // ignore storage errors
      }
    }

    // Оновлення мета-тегу theme-color та відкладене оновлення favicon (без спаму мережевих запитів)
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', mode === 'dark' ? '#0d0f12' : '#ffffff');
    }

    if (faviconTimer) clearTimeout(faviconTimer);
    faviconTimer = setTimeout(function () {
      faviconTimer = 0;
      const favicon = document.querySelector('link[rel="icon"]');
      if (favicon) {
        const targetFavicon = activeMode === 'dark' ? 'assets/images/logo.svg' : 'assets/images/logo-light.svg';
        if (favicon.getAttribute('href') !== targetFavicon) {
          favicon.setAttribute('href', targetFavicon);
        }
      }
    }, 140);

    // Автоматична підміна всіх зображень і SVG-іконок із data-theme-src-dark / data-theme-src-light
    document.querySelectorAll('[data-theme-src-dark][data-theme-src-light]').forEach(function (el) {
      const targetSrc = mode === 'dark'
        ? el.getAttribute('data-theme-src-dark')
        : el.getAttribute('data-theme-src-light');
      if (el.tagName === 'SOURCE') {
        if (el.getAttribute('srcset') !== targetSrc) el.setAttribute('srcset', targetSrc);
      } else if (el.getAttribute('src') !== targetSrc) {
        el.setAttribute('src', targetSrc);
      }
    });

    // Оновлення кнопок перемикача теми (без конфлікту aria-label із видимим текстом WCAG)
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      const isLight = mode === 'light';
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute('title', isLight ? 'Світла тема (натисніть для темної Emerald)' : 'Темна тема (натисніть для світлої біло-помаранчевої)');
      const labelEl = btn.querySelector('[data-theme-toggle-label]');
      if (labelEl) {
        labelEl.textContent = isLight ? 'Світла' : 'Темна';
      }
      const iconEl = btn.querySelector('[data-theme-toggle-icon]');
      if (iconEl) {
        const nextIcon = isLight ? 'assets/icons/icon_sun.svg' : 'assets/icons/icon_moon.svg';
        if (iconEl.getAttribute('src') !== nextIcon) iconEl.setAttribute('src', nextIcon);
      }
    });

    window.dispatchEvent(new CustomEvent('lootradar:theme_changed', { detail: { theme: mode } }));
  }

  function toggleTheme(ev) {
    if (ev && typeof ev.preventDefault === 'function') {
      ev.preventDefault();
    }
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastToggleAt < TOGGLE_COOLDOWN_MS) return;
    lastToggleAt = now;
    applyTheme(activeMode === 'dark' ? 'light' : 'dark', true);
  }

  function initThemeUI() {
    applyTheme(getSavedTheme(), false);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      if (btn.dataset.themeBound === '1') return;
      btn.dataset.themeBound = '1';
      btn.addEventListener('click', toggleTheme);
    });
  }

  window.LootRadarTheme = {
    get: function () {
      return activeMode;
    },
    set: function (mode) {
      applyTheme(mode, true);
    },
    toggle: toggleTheme,
    syncImages: function () {
      const mode = this.get();
      document.querySelectorAll('[data-theme-src-dark][data-theme-src-light]').forEach(function (el) {
        const targetSrc = mode === 'dark'
          ? el.getAttribute('data-theme-src-dark')
          : el.getAttribute('data-theme-src-light');
        if (el.tagName === 'SOURCE') {
          if (el.getAttribute('srcset') !== targetSrc) el.setAttribute('srcset', targetSrc);
        } else if (el.getAttribute('src') !== targetSrc) {
          el.setAttribute('src', targetSrc);
        }
      });
    },
    applyThemeImages: function () {
      this.syncImages();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeUI);
  } else {
    initThemeUI();
  }
})();
