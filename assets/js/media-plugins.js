/**
 * LootRadar — Інтеграція динамічних медіакомпонентів та JS-бібліотек
 * Лабораторна робота № 10: Swiper.js v11, Fancybox v5, Typed.js (Vanilla JS + CDN)
 */

(function () {
  'use strict';

  /**
   * 1. Ініціалізація Typed.js у Hero-секції
   */
  function initTypedHero() {
    const target = document.getElementById('typed-text');
    if (!target || typeof Typed === 'undefined') return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    target.textContent = '';

    new Typed('#typed-text', {
      strings: [
        'Історичні мінімуми без фейкових націнок.',
        '100% безкоштовні роздачі у Steam щодня.',
        'Миттєві алерти знижок у Telegram та Discord.',
        'Перевірена 5-річна аналітика цін Steam API.'
      ],
      typeSpeed: 50,
      backSpeed: 30,
      backDelay: 2200,
      startDelay: 300,
      smartBackspace: true,
      loop: true,
      showCursor: true,
      cursorChar: '|'
    });
  }

  /**
   * 2. Ініціалізація інтерактивного слайдера відгуків Swiper.js v11
   */
  function initReviewsSwiper() {
    const sliderEl = document.querySelector('.reviews-swiper');
    if (!sliderEl || typeof Swiper === 'undefined') return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let transitionWatchdog = null;

    function armTransitionWatchdog(sw, duration) {
      clearTimeout(transitionWatchdog);
      if (!duration || duration <= 0) return;
      transitionWatchdog = setTimeout(function () {
        if (sw && !sw.destroyed && sw.animating) {
          sw.transitionEnd(true);
        }
      }, duration + 80);
    }

    function goToSlideRealIndex(sw, targetIndex) {
      if (!sw || sw.destroyed) return;
      clearTimeout(transitionWatchdog);
      if (sw.animating) {
        sw.transitionEnd(false);
      }

      if (!sw.params.loop) {
        sw.slideTo(targetIndex, sw.params.speed);
        return;
      }

      const total = sw.slides.length;
      if (sw.realIndex === targetIndex) return;

      const spv = Math.ceil(Number(sw.params.slidesPerView) || 1);
      let domIdx = sw.getSlideIndexByData(targetIndex);

      if (total - domIdx < spv) {
        const currentReal = sw.realIndex;
        const forwardDist = (targetIndex - currentReal + total) % total;
        const backwardDist = (currentReal - targetIndex + total) % total;
        const direction = forwardDist <= backwardDist ? 'next' : 'prev';

        sw.loopFix({
          direction: direction,
          slideTo: true,
          activeSlideIndex: direction === 'next' ? domIdx + 1 : domIdx - total + 1,
          slideRealIndex: direction === 'next' ? currentReal : undefined
        });
        domIdx = sw.getSlideIndexByData(targetIndex);
      }

      const maxSnap = sw.snapGrid.length - 1;
      if (domIdx > maxSnap) {
        const wrapper = sw.wrapperEl;
        const shift = domIdx - maxSnap;
        for (let k = 0; k < shift; k += 1) {
          wrapper.appendChild(wrapper.firstElementChild);
        }
        sw.slides = Array.from(wrapper.children);
        sw.updateSlides();
        sw.updateSlidesClasses();

        const currentDomIdx = sw.getSlideIndexByData(sw.realIndex);
        if (currentDomIdx >= 0 && currentDomIdx <= maxSnap) {
          sw.slideTo(currentDomIdx, 0, false, true);
        }
        domIdx = sw.getSlideIndexByData(targetIndex);
      }

      void sw.wrapperEl.offsetWidth;
      sw.slideTo(domIdx, sw.params.speed, true, false);
    }

    const reviewsSwiper = new Swiper('.reviews-swiper', {
      loop: true,
      loopPreventsSliding: false,
      speed: 450,
      spaceBetween: 24,
      grabCursor: true,
      watchOverflow: true,
      autoplay: prefersReducedMotion
        ? false
        : {
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          },
      pagination: {
        el: '.reviews-pagination',
        clickable: true
      },
      navigation: {
        nextEl: '.reviews-button-next',
        prevEl: '.reviews-button-prev'
      },
      keyboard: {
        enabled: true,
        onlyInViewport: true
      },
      a11y: {
        enabled: true,
        prevSlideMessage: 'Попередній відгук спільноти',
        nextSlideMessage: 'Наступний відгук спільноти',
        paginationBulletMessage: 'Перейти до відгуку {{index}}'
      },
      breakpoints: {
        320: {
          slidesPerView: 1,
          spaceBetween: 16
        },
        768: {
          slidesPerView: 2,
          spaceBetween: 20
        },
        1024: {
          slidesPerView: 3,
          spaceBetween: 24
        }
      },
      on: {
        setTransition: function (sw, duration) {
          armTransitionWatchdog(sw, duration);
        },
        transitionEnd: function () {
          clearTimeout(transitionWatchdog);
        }
      }
    });

    const paginationEl = document.querySelector('.reviews-pagination');
    if (paginationEl) {
      function handlePaginationActivate(event) {
        const bullet = event.target.closest('.swiper-pagination-bullet');
        if (!bullet) return;
        const bullets = Array.from(paginationEl.querySelectorAll('.swiper-pagination-bullet'));
        const idx = bullets.indexOf(bullet);
        if (idx === -1) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        goToSlideRealIndex(reviewsSwiper, idx);
      }

      paginationEl.addEventListener('click', handlePaginationActivate, true);
      paginationEl.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          handlePaginationActivate(event);
        }
      }, true);
    }
  }

  /**
   * 3. Ініціалізація модальної медіагалереї Fancybox v5
   */
  function initMediaGallery() {
    if (typeof Fancybox === 'undefined') return;

    Fancybox.bind("[data-fancybox='lootradar-gallery']", {
      Carousel: {
        transition: 'fade'
      },
      Images: {
        Panzoom: {
          maxScale: 3
        }
      },
      Thumbs: {
        type: 'classic',
        showOnStart: true
      },
      Toolbar: {
        display: {
          left: ['infobar'],
          middle: ['zoomIn', 'zoomOut', 'toggle1to1'],
          right: ['slideshow', 'thumbs', 'close']
        }
      },
      l10n: {
        CLOSE: 'Закрити',
        NEXT: 'Наступне зображення',
        PREV: 'Попереднє зображення',
        MODAL: 'Ви можете закрити це модальне вікно клавішею ESC',
        ERROR: 'Не вдалося завантажити зображення',
        IMAGE_ERROR: 'Зображення не знайдено',
        TOGGLE_ZOOM: 'Змінити масштаб',
        TOGGLE_THUMBS: 'Показати/сховати мініатюри',
        TOGGLE_SLIDESHOW: 'Запустити/зупинити слайдшоу'
      }
    });
  }

  /**
   * 4. Відкладена ініціалізація фонового відео Hero (збереження LCP та трафіку на мобільних)
   */
  function initHeroVideo() {
    const video = document.getElementById('hero-bg-video');
    if (!video) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    if (prefersReducedMotion || isSmallScreen || saveData) return;

    const activateVideo = function () {
      const sources = video.querySelectorAll('source[data-src]');
      if (!sources.length) return;
      sources.forEach(function (srcEl) {
        srcEl.src = srcEl.getAttribute('data-src');
        srcEl.removeAttribute('data-src');
      });
      video.addEventListener('canplay', function () {
        video.classList.remove('opacity-0');
        video.classList.add('opacity-80');
      }, { once: true });
      video.load();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {});
      }
    };

    const scheduleVideo = function () {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(activateVideo, { timeout: 2500 });
      } else {
        setTimeout(activateVideo, 1200);
      }
    };

    if (document.readyState === 'complete') {
      scheduleVideo();
    } else {
      window.addEventListener('load', scheduleVideo, { once: true });
    }
  }

  /**
   * Лінива ініціалізація Swiper.js при наближенні до секції #reviews
   * (усуває Forced Reflow 46 мс під час початкового завантаження сторінки)
   */
  function scheduleReviewsSwiper() {
    const reviewsSection = document.getElementById('reviews');
    if (!reviewsSection) return;

    let initialized = false;
    const mount = function () {
      if (initialized) return;
      initialized = true;
      initReviewsSwiper();
    };

    if (!('IntersectionObserver' in window) || window.location.hash === '#reviews') {
      mount();
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        for (let i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) {
            observer.disconnect();
            mount();
            break;
          }
        }
      },
      { rootMargin: '350px 0px' }
    );
    observer.observe(reviewsSection);
  }

  function initMediaPlugins() {
    initTypedHero();
    scheduleReviewsSwiper();
    initMediaGallery();
    initHeroVideo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMediaPlugins);
  } else {
    initMediaPlugins();
  }
})();
