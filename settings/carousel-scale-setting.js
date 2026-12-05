// Standalone Setting: Equal title/caption size, wide-screen-like compact cards & bounded landscape container
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';

  const cssText = `
    /* Keep carousel row aligned like wide-screen without tall card stretch */
    .embla .embla__container {
      display: flex !important;
      align-items: flex-start !important;
    }

    .embla .embla__slide {
      height: auto !important;
      align-self: flex-start !important;
    }

    .embla .item,
    .embla .item-wrapper,
    .embla .card-wrapper,
    .embla .card,
    .embla .card-box,
    .embla .item-content {
      height: auto !important;
      min-height: 0 !important;
      margin-bottom: 0 !important;
    }

    /* Match title font size & line-height to normal text/caption */
    .embla h1,
    .embla h2,
    .embla h3,
    .embla h4,
    .embla h5,
    .embla h6,
    .embla .mbr-section-title,
    .embla .card-title,
    .embla .mbr-text,
    .embla .card-text,
    .embla p {
      font-size: 0.95rem !important;
      line-height: 1.4 !important;
    }

    .embla .mbr-section-btn,
    .embla .card-btn {
      margin-top: 0.45rem !important;
      margin-bottom: 0 !important;
    }

    .embla .mbr-section-btn .btn {
      padding: 0.32rem 0.75rem !important;
      font-size: 0.82rem !important;
    }

    /* Android desktop-view modes (wide-desktop & compact-phone): keep carousel contained like desktop */
    html[data-rorabina-desktop-mode="wide-desktop"] .embla,
    html[data-rorabina-desktop-mode="compact-phone"] .embla {
      width: 100% !important;
      max-width: 1140px !important;
      margin-left: auto !important;
      margin-right: auto !important;
    }

    html[data-rorabina-desktop-mode="wide-desktop"] .embla__viewport,
    html[data-rorabina-desktop-mode="compact-phone"] .embla__viewport {
      width: 100% !important;
      margin-left: auto !important;
      margin-right: auto !important;
      overflow: hidden !important;
    }

    /* Android / Mobile Landscape: compact wide-screen-like multi-card row & shorter cards */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      .embla .embla__slide {
        flex: 0 0 25% !important;
        min-width: 25% !important;
        max-width: 25% !important;
      }

      .embla .item-img,
      .embla .image-wrapper,
      .embla .slider-image {
        height: auto !important;
        min-height: 0 !important;
        margin-bottom: 0.4rem !important;
        padding-bottom: 0 !important;
      }

      .embla .item-img img,
      .embla .image-wrapper img,
      .embla .slider-image img,
      .embla img {
        width: 100% !important;
        height: 120px !important;
        max-height: 120px !important;
        object-fit: cover !important;
        display: block !important;
      }

      .embla .card-box,
      .embla .item-content {
        padding-top: 0.35rem !important;
        padding-bottom: 0.45rem !important;
      }

      .embla h1,
      .embla h2,
      .embla h3,
      .embla h4,
      .embla h5,
      .embla h6,
      .embla .mbr-section-title,
      .embla .card-title,
      .embla .mbr-text,
      .embla .card-text,
      .embla p {
        font-size: 0.85rem !important;
        line-height: 1.32 !important;
        margin-top: 0 !important;
        margin-bottom: 0.3rem !important;
      }

      .embla .mbr-section-btn .btn {
        padding: 0.25rem 0.65rem !important;
        font-size: 0.75rem !important;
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountStyle);
  } else {
    mountStyle();
  }
  window.addEventListener('load', mountStyle);
})();
