// Standalone Setting: Auto-wrap carousel card titles so long titles don't distort images above them
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-title-wrap';

  const cssText = `
    .embla .embla__slide,
    .embla .item,
    .embla .item-wrapper,
    .embla .card-wrapper,
    .embla .card,
    .embla .card-box,
    .embla .item-content {
      min-width: 0 !important;
    }

    .embla h1,
    .embla h2,
    .embla h3,
    .embla h4,
    .embla h5,
    .embla h6,
    .embla .mbr-section-title,
    .embla .card-title {
      white-space: normal !important;
      overflow-wrap: break-word !important;
      word-wrap: break-word !important;
      word-break: break-word !important;
      min-width: 0 !important;
      max-width: 100% !important;
    }

    .embla .item-img,
    .embla .image-wrapper,
    .embla .slider-image,
    .embla img {
      flex-shrink: 0 !important;
    }
  `;

  function mountStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = cssText;
    (document.body || document.head).appendChild(style);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountStyle);
  } else {
    mountStyle();
  }
  window.addEventListener('load', mountStyle);
})();
