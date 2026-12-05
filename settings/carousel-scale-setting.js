// Standalone Setting: Balanced carousel typography & compact landscape cards/images
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';

  const cssText = `
    /* Balanced card title & normal-sized body/caption text */
    .embla .mbr-section-title,
    .embla h2,
    .embla h3 {
      font-size: 1.15rem !important;
      line-height: 1.3 !important;
    }

    .embla .mbr-text,
    .embla p {
      font-size: 1rem !important;
      line-height: 1.45 !important;
    }

    .embla .mbr-section-btn .btn {
      padding: 0.35rem 0.85rem !important;
      font-size: 0.85rem !important;
    }

    /* Mobile / Android portrait tuning */
    @media (max-width: 991.98px) {
      .embla .mbr-section-title,
      .embla h2,
      .embla h3 {
        font-size: 1.05rem !important;
        line-height: 1.3 !important;
      }

      .embla .mbr-text,
      .embla p {
        font-size: 0.95rem !important;
        line-height: 1.4 !important;
      }

      .embla .mbr-section-btn .btn {
        padding: 0.32rem 0.75rem !important;
        font-size: 0.8rem !important;
      }
    }

    /* Android / Mobile Landscape: smaller photos & multi-card side-by-side layout */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      .embla .embla__slide {
        flex: 0 0 25% !important;
        min-width: 25% !important;
        max-width: 25% !important;
      }

      .embla .item-img img,
      .embla .image-wrapper img,
      .embla .slider-image img,
      .embla img {
        width: 100% !important;
        height: 135px !important;
        max-height: 135px !important;
        object-fit: cover !important;
      }

      .embla .mbr-section-title,
      .embla h2,
      .embla h3 {
        font-size: 0.95rem !important;
        line-height: 1.25 !important;
      }

      .embla .mbr-text,
      .embla p {
        font-size: 0.88rem !important;
        line-height: 1.35 !important;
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
