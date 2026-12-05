// Standalone Setting: Default carousel card appearance normally, scaled & re-synced in Android/mobile landscape
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';
  const landscapeQuery = window.matchMedia('(orientation: landscape) and (max-width: 1199.98px)');

  const cssText = `
    /* Android / Mobile Landscape: scale down carousel cards & fit more side by side */
    @media (orientation: landscape) and (max-width: 1199.98px) {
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
        font-size: 0.85rem !important;
        line-height: 1.25 !important;
        margin-top: 0 !important;
        margin-bottom: 0.25rem !important;
      }

      .embla .mbr-text,
      .embla .card-text,
      .embla p {
        font-size: 0.78rem !important;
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
        font-size: 0.72rem !important;
      }
    }
  `;

  function mountStyle() {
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
    document.querySelectorAll('.embla').forEach((el) => {
      const api = findEmblaApi(el);
      if (api) {
        api.reInit();
      }
    });
  }

  let syncTimer = null;
  function scheduleSync(delay = 220) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      window.requestAnimationFrame(() => {
        syncEmblaCarousels();
        window.dispatchEvent(new UIEvent('resize', { bubbles: true, cancelable: false }));
      });
    }, delay);
  }

  function onReady() {
    mountStyle();
    scheduleSync(120);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  window.addEventListener('load', () => {
    mountStyle();
    scheduleSync(250);
    setTimeout(syncEmblaCarousels, 700);
  });

  window.addEventListener('pageshow', () => {
    mountStyle();
    scheduleSync(250);
  });

  window.addEventListener('orientationchange', () => {
    scheduleSync(250);
  });

  if (typeof landscapeQuery.addEventListener === 'function') {
    landscapeQuery.addEventListener('change', () => scheduleSync(220));
  } else if (typeof landscapeQuery.addListener === 'function') {
    landscapeQuery.addListener(() => scheduleSync(220));
  }
})();
