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

  function initMediaPlugins() {
    initTypedHero();
    initReviewsSwiper();
    initMediaGallery();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMediaPlugins);
  } else {
    initMediaPlugins();
  }
})();
