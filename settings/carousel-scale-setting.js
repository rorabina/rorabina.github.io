// Standalone Setting: Full-width landscape card scaling, hard last-card clamp, and matched site body font size
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';
  const FONT_VAR = '--rorabina-site-body-font-size';
  const landscapeQuery = window.matchMedia('(orientation: landscape) and (max-width: 1199.98px)');

  const cssText = `
    /* Match carousel titles to the exact normal website text size */
    .embla h1,
    .embla h2,
    .embla h3,
    .embla h4,
    .embla h5,
    .embla h6,
    .embla .mbr-section-title,
    .embla .card-title {
      font-size: var(${FONT_VAR}, 1rem) !important;
    }

    /* Android / Mobile Landscape: scale down carousel cards & keep full-width track bounded to last card */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      .embla,
      .embla .embla__viewport {
        overflow: hidden !important;
        max-width: 100% !important;
      }

      .embla .embla__container {
        display: flex !important;
        align-items: flex-start !important;
      }

      .embla .embla__slide {
        flex: 0 0 25% !important;
        min-width: 25% !important;
        max-width: 25% !important;
        height: auto !important;
        align-self: flex-start !important;
        box-sizing: border-box !important;
      }

      .embla .item,
      .embla .item-wrapper,
      .embla .card-wrapper,
      .embla .card,
      .embla .card-box,
      .embla .item-content,
      .embla .item-img,
      .embla .image-wrapper,
      .embla .slider-image {
        height: auto !important;
        min-height: 0 !important;
      }

      .embla .item-img,
      .embla .image-wrapper,
      .embla .slider-image {
        margin-bottom: 0.35rem !important;
        padding-bottom: 0 !important;
      }

      .embla .item-img img,
      .embla .image-wrapper img,
      .embla .slider-image img,
      .embla img {
        width: 100% !important;
        height: 115px !important;
        max-height: 115px !important;
        object-fit: cover !important;
        display: block !important;
      }

      .embla .card-box,
      .embla .item-content {
        padding-top: 0.3rem !important;
        padding-bottom: 0.4rem !important;
      }

      .embla h1,
      .embla h2,
      .embla h3,
      .embla h4,
      .embla h5,
      .embla h6,
      .embla .mbr-section-title,
      .embla .card-title {
        font-size: calc(var(${FONT_VAR}, 1rem) * 0.85) !important;
        line-height: 1.25 !important;
        margin-top: 0 !important;
        margin-bottom: 0.25rem !important;
      }

      .embla .mbr-text,
      .embla .card-text,
      .embla p {
        font-size: calc(var(${FONT_VAR}, 1rem) * 0.78) !important;
        line-height: 1.3 !important;
        margin-top: 0 !important;
        margin-bottom: 0.3rem !important;
      }

      .embla .mbr-section-btn,
      .embla .card-btn {
        margin-top: 0.3rem !important;
        margin-bottom: 0 !important;
      }

      .embla .mbr-section-btn .btn {
        padding: 0.22rem 0.6rem !important;
        font-size: calc(var(${FONT_VAR}, 1rem) * 0.72) !important;
      }
    }
  `;

  function syncSiteBodyFontSize() {
    const sampleP = document.querySelector('p:not(.embla p):not(.embla .mbr-text)');
    const targetEl = sampleP || document.body;
    if (!targetEl) return;
    const computed = window.getComputedStyle(targetEl).fontSize;
    if (computed && computed !== '0px') {
      document.documentElement.style.setProperty(FONT_VAR, computed);
    }
  }

  function mountStyle() {
    syncSiteBodyFontSize();
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = cssText;
    (document.body || document.head).appendChild(style);
  }

  function findEmblaApi(el) {
    if (!el) return null;
    if (el.emblaApi && typeof el.emblaApi.reInit === 'function') return el.emblaApi;
    if (el._embla && typeof el._embla.reInit === 'function') return el._embla;
    if (el.__embla && typeof el.__embla.reInit === 'function') return el.__embla;
    for (const key of Object.keys(el)) {
      const val = el[key];
      if (val && typeof val === 'object' && typeof val.reInit === 'function' && typeof val.scrollTo === 'function') {
        return val;
      }
    }
    return null;
  }

  function clampContainerScroll(el) {
    if (!el || !landscapeQuery.matches) return;
    const scrollables = [el, el.querySelector('.embla__viewport'), el.querySelector('.embla__container')];
    scrollables.forEach((node) => {
      if (!node) return;
      const maxScrollLeft = Math.max(0, node.scrollWidth - node.clientWidth);
      if (node.scrollLeft > maxScrollLeft) {
        node.scrollLeft = maxScrollLeft;
      }
    });
  }

  function clampEmblaEnd(el, api) {
    clampContainerScroll(el);
    if (!api || !landscapeQuery.matches) return;

    const snaps = typeof api.scrollSnapList === 'function' ? api.scrollSnapList() : null;
    if (!snaps || !snaps.length) return;
    const lastIndex = snaps.length - 1;
    const progress = typeof api.scrollProgress === 'function' ? api.scrollProgress() : 0;
    const selected = typeof api.selectedScrollSnap === 'function' ? api.selectedScrollSnap() : 0;

    if (progress > 1.001 || selected > lastIndex) {
      api.scrollTo(lastIndex, true);
    }
  }

  function attachClampListeners(el, api) {
    if (!el) return;
    if (!el.__rorabinaScrollBound) {
      el.__rorabinaScrollBound = true;
      el.addEventListener('scroll', () => clampContainerScroll(el), { passive: true });
      const vp = el.querySelector('.embla__viewport');
      if (vp) {
        vp.addEventListener('scroll', () => clampContainerScroll(el), { passive: true });
      }
    }

    if (!api || api.__rorabinaClampBound || typeof api.on !== 'function') return;
    api.__rorabinaClampBound = true;
    ['scroll', 'settle', 'select'].forEach((evt) => {
      api.on(evt, () => clampEmblaEnd(el, api));
    });
  }

  function syncEmblaCarousels() {
    syncSiteBodyFontSize();
    document.querySelectorAll('.embla').forEach((el) => {
      const api = findEmblaApi(el);
      if (api) {
        api.reInit();
        attachClampListeners(el, api);
        clampEmblaEnd(el, api);
      } else {
        attachClampListeners(el, null);
        clampContainerScroll(el);
      }
    });
  }

  let syncTimer = null;
  let burstTimers = [];

  function clearBurst() {
    burstTimers.forEach((id) => clearTimeout(id));
    burstTimers = [];
  }

  function scheduleSync(delay = 200, withBurst = false) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      window.requestAnimationFrame(() => {
        syncEmblaCarousels();
        window.dispatchEvent(new UIEvent('resize', { bubbles: true, cancelable: false }));
      });
    }, delay);

    if (withBurst) {
      clearBurst();
      [450, 900, 1500].forEach((ms) => {
        burstTimers.push(
          setTimeout(() => {
            window.requestAnimationFrame(syncEmblaCarousels);
          }, ms)
        );
      });
    }
  }

  function onReady() {
    mountStyle();
    scheduleSync(150, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  window.addEventListener('load', () => {
    mountStyle();
    scheduleSync(250, true);
  });

  window.addEventListener('pageshow', () => {
    mountStyle();
    scheduleSync(250, true);
  });

  window.addEventListener('orientationchange', () => {
    scheduleSync(250, true);
  });

  if (typeof landscapeQuery.addEventListener === 'function') {
    landscapeQuery.addEventListener('change', () => scheduleSync(220, true));
  } else if (typeof landscapeQuery.addListener === 'function') {
    landscapeQuery.addListener(() => scheduleSync(220, true));
  }
})();
