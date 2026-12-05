// Standalone Setting: Equalized title/caption font sizes & compact landscape vertical spacing
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';

  const cssText = `
    /* Match card title font size to normal text/caption font size */
    .embla .mbr-section-title,
    .embla h2,
    .embla h3,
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
      .embla h3,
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

    /* Android / Mobile Landscape: keep resized images & multi-card row, remove extra vertical gap */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      .embla .embla__slide {
        flex: 0 0 25% !important;
        min-width: 25% !important;
        max-width: 25% !important;
        height: auto !important;
        align-self: flex-start !important;
      }

      .embla .item,
      .embla .item-wrapper,
      .embla .card-wrapper,
      .embla .item-img,
      .embla .image-wrapper,
      .embla .slider-image {
        height: auto !important;
        min-height: 0 !important;
        margin-bottom: 0 !important;
      }

      .embla .item-img,
      .embla .image-wrapper,
      .embla .slider-image {
        margin-bottom: 0.45rem !important;
        padding-bottom: 0 !important;
      }

      .embla .item-img img,
      .embla .image-wrapper img,
      .embla .slider-image img,
      .embla img {
        width: 100% !important;
        height: 135px !important;
        max-height: 135px !important;
        object-fit: cover !important;
        display: block !important;
      }

      .embla .mbr-section-title,
      .embla h2,
      .embla h3,
      .embla .mbr-text,
      .embla p {
        font-size: 0.88rem !important;
        line-height: 1.35 !important;
        margin-top: 0 !important;
        margin-bottom: 0.35rem !important;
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
