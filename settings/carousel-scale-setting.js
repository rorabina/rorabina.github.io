// Standalone Setting: Square landscape images, automatic title wrapping, tighter card spacing & matched site body font size
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';
  const FONT_VAR = '--rorabina-site-body-font-size';
  const landscapeQuery = window.matchMedia('(orientation: landscape) and (max-width: 1199.98px)');

  const cssText = `
    /* Match carousel titles to normal website text size & wrap automatically */
    .embla h1,
    .embla h2,
    .embla h3,
    .embla h4,
    .embla h5,
    .embla h6,
    .embla .mbr-section-title,
    .embla .card-title {
      font-size: var(${FONT_VAR}, 1rem) !important;
      white-space: normal !important;
      overflow-wrap: break-word !important;
      word-wrap: break-word !important;
      word-break: break-word !important;
      min-width: 0 !important;
      max-width: 100% !important;
    }

    /* Android / Mobile Landscape: square images, wrapped titles & tighter spacing like desktop */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      .embla,
      .embla .embla__viewport {
        overflow: hidden !important;
        max-width: 100% !important;
      }

      .embla .embla__container {
        display: flex !important;
        align-items: flex-start !important;
        gap: 0.45rem !important;
      }

      .embla .embla__slide {
        height: auto !important;
        align-self: flex-start !important;
        box-sizing: border-box !important;
        min-width: 0 !important;
        padding-left: 0.2rem !important;
        padding-right: 0.2rem !important;
      }

      .embla .item,
      .embla .item-wrapper,
      .embla .card-wrapper,
      .embla .card,
      .embla .card-box,
      .embla .item-content {
        height: auto !important;
        min-height: 0 !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
      }

      /* Square card images without stretching when titles wrap */
      .embla .item-img,
      .embla .image-wrapper,
      .embla .slider-image {
        width: 100% !important;
        aspect-ratio: 1 / 1 !important;
        height: auto !important;
        min-height: 0 !important;
        margin-bottom: 0.35rem !important;
        padding-bottom: 0 !important;
        overflow: hidden !important;
        flex: 0 0 auto !important;
      }

      .embla .item-img img,
      .embla .image-wrapper img,
      .embla .slider-image img,
      .embla img {
        width: 100% !important;
        height: 100% !important;
        aspect-ratio: 1 / 1 !important;
        object-fit: cover !important;
        display: block !important;
      }

      .embla .card-box,
      .embla .item-content {
        padding-top: 0.25rem !important;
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
        font-size: calc(var(${FONT_VAR}, 1rem) * 0.92) !important;
        line-height: 1.25 !important;
        margin-top: 0 !important;
        margin-bottom: 0.25rem !important;
        white-space: normal !important;
        overflow-wrap: break-word !important;
        word-wrap: break-word !important;
        word-break: break-word !important;
        min-width: 0 !important;
        max-width: 100% !important;
      }

      .embla .mbr-text,
      .embla .card-text,
      .embla p {
        font-size: calc(var(${FONT_VAR}, 1rem) * 0.85) !important;
        line-height: 1.3 !important;
        margin-top: 0 !important;
        margin-bottom: 0.3rem !important;
        white-space: normal !important;
        overflow-wrap: break-word !important;
        min-width: 0 !important;
      }

      .embla .mbr-section-btn,
      .embla .card-btn {
        margin-top: 0.25rem !important;
        margin-bottom: 0 !important;
      }

      .embla .mbr-section-btn .btn {
        padding: 0.22rem 0.6rem !important;
        font-size: calc(var(${FONT_VAR}, 1rem) * 0.78) !important;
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

  function syncEmblaCarousels() {
    syncSiteBodyFontSize();
    document.querySelectorAll('.embla').forEach((el) => {
      const api = findEmblaApi(el);
      if (api && typeof api.reInit === 'function') {
        api.reInit();
      }
    });
  }

  let syncTimer = null;
  let burstTimers = [];

  function clearBurst() {
    burstTimers.forEach((id) => clearTimeout(id));
    burstTimers = [];
  }

  function scheduleSync(delay = 250, withBurst = false) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new UIEvent('resize', { bubbles: true, cancelable: false }));
        window.requestAnimationFrame(syncEmblaCarousels);
      });
    }, delay);

    if (withBurst) {
      clearBurst();
      [600, 1300, 2100].forEach((ms) => {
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
    scheduleSync(200, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  window.addEventListener('load', () => {
    mountStyle();
    scheduleSync(350, true);
  });

  window.addEventListener('pageshow', () => {
    mountStyle();
    scheduleSync(350, true);
  });

  window.addEventListener('orientationchange', () => {
    scheduleSync(350, true);
  });

  if (typeof landscapeQuery.addEventListener === 'function') {
    landscapeQuery.addEventListener('change', () => scheduleSync(300, true));
  } else if (typeof landscapeQuery.addListener === 'function') {
    landscapeQuery.addListener(() => scheduleSync(300, true));
  }
})();
