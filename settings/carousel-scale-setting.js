// Standalone Setting: Compact inner typography & spacing for carousel cards without touching track alignment
(function applyCarouselScaleSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'carousel-scale-setting-styles';

  const cssText = `
    /* Keep outer carousel track & slide alignment untouched */
    .embla .card-wrapper,
    .embla .item-wrapper {
      padding: 0.9rem 1rem !important;
    }

    .embla .mbr-section-title,
    .embla h2,
    .embla h3 {
      font-size: 1.05rem !important;
      line-height: 1.25 !important;
    }

    .embla .mbr-text,
    .embla p {
      font-size: 0.82rem !important;
      line-height: 1.38 !important;
    }

    .embla .mbr-section-btn .btn {
      padding: 0.35rem 0.8rem !important;
      font-size: 0.78rem !important;
    }

    /* Slightly more compact inner card text on Android / mobile viewports */
    @media (max-width: 991.98px) {
      .embla .card-wrapper,
      .embla .item-wrapper {
        padding: 0.8rem 0.9rem !important;
      }

      .embla .mbr-section-title,
      .embla h2,
      .embla h3 {
        font-size: 0.98rem !important;
      }

      .embla .mbr-text,
      .embla p {
        font-size: 0.78rem !important;
        line-height: 1.35 !important;
      }

      .embla .mbr-section-btn .btn {
        padding: 0.32rem 0.72rem !important;
        font-size: 0.74rem !important;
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
