// Standalone Web Setting: 80% Zoom, Section Layout Preservation & Consistent Android Portrait/Landscape Scale
(function applyZoomSetting() {
  // Skip standalone web utilities under /app/ so full-screen clocks/tools stay 1:1
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'zoom-setting-styles';
  const ZOOM_FACTOR = 0.8;

  const cssText = `
    html {
      zoom: ${ZOOM_FACTOR} !important;
      width: 100% !important;
      height: auto !important;
      min-height: 100% !important;
      overflow-x: clip !important;
      overflow-y: visible !important;
      -webkit-text-size-adjust: 100% !important;
      text-size-adjust: 100% !important;
    }

    body {
      display: block !important;
      width: 100% !important;
      height: auto !important;
      min-height: 100% !important;
      overflow: visible !important;
      -webkit-text-size-adjust: 100% !important;
      text-size-adjust: 100% !important;
    }

    body,
    body * {
      -webkit-text-size-adjust: 100% !important;
      text-size-adjust: 100% !important;
    }

    /* Restore full-screen height for Mobirise .mbr-fullscreen blocks (100vh / 0.8 = 125vh), excluding slider3 */
    section.mbr-fullscreen:not(#slider03-hp):not(.slider3),
    .mbr-fullscreen:not(#slider03-hp):not(.slider3) {
      min-height: 125vh !important;
    }

    /* Desktop (>= 992px) ONLY: Preserve uncropped background media & caption alignment on section#slider03-hp.slider3 */
    @media (min-width: 992px) {
      section#slider03-hp,
      section#slider03-hp.slider3 {
        min-height: 0 !important;
        height: auto !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        background-color: #000000 !important;
      }

      section#slider03-hp .carousel-inner,
      section#slider03-hp .carousel-item,
      section#slider03-hp .carousel-item .item-wrapper {
        min-height: 0 !important;
        height: auto !important;
      }

      section#slider03-hp .carousel-item img,
      section#slider03-hp .carousel-item .mbr-background-img {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        object-fit: contain !important;
        object-position: center center !important;
      }

      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        width: 100% !important;
        max-width: 1320px !important;
        margin-left: auto !important;
        margin-right: auto !important;
        padding-left: clamp(28px, 3.6vw, 52px) !important;
        padding-right: clamp(28px, 3.6vw, 52px) !important;
        box-sizing: border-box !important;
      }

      section#slider03-hp .carousel-item .row {
        margin-left: 0 !important;
        margin-right: 0 !important;
      }

      section#slider03-hp .carousel-item [class*="col-"] {
        padding-left: 0 !important;
        padding-right: 0 !important;
        margin-left: 0 !important;
      }
    }

    @media (min-width: 992px) and (max-width: 1399.98px) {
      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        max-width: 1140px !important;
      }
    }

    @media (min-width: 992px) and (max-width: 1199.98px) {
      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        max-width: 960px !important;
      }
    }

    /* Android/Mobile Landscape: keep text & element scale consistent with portrait, and arrange cards 2-up */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      body {
        font-size: 16px !important;
      }

      h1, .display-1 { font-size: 2.25rem !important; }
      h2, .display-2 { font-size: 1.85rem !important; }
      h3, .display-5 { font-size: 1.35rem !important; }
      p, .mbr-text, .card-text, a, button, li, span {
        max-width: 100%;
      }

      section#features036-fq .row {
        display: flex !important;
        flex-wrap: wrap !important;
      }

      section#features036-fq .row > [class*="col-"] {
        flex: 0 0 50% !important;
        max-width: 50% !important;
        box-sizing: border-box !important;
      }
    }

    /* Prevent Mobirise scroll-reveal / parallax under zoom: 0.8 from hiding lower section & footer contents */
    section,
    section .container,
    section .container-fluid,
    section .row,
    section [class*="col-"],
    section .card,
    section .card-wrapper,
    section .item,
    section .item-wrapper,
    section .content-wrap,
    section#features036-fq,
    section#features036-fq *,
    section#footer02-hr,
    section#footer02-hr *,
    section[class*="footer"],
    section[class*="footer"] *,
    footer,
    footer * {
      opacity: 1 !important;
      visibility: visible !important;
    }

    section#features036-fq,
    section#footer02-hr,
    section[class*="footer"],
    footer {
      display: block !important;
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      overflow: visible !important;
      background-attachment: scroll !important;
    }

    /* Keep Mobirise scroll-reveal hidden class from blanking elements under CSS zoom */
    .hidden.animated,
    .mbr-section .hidden {
      opacity: 1 !important;
      visibility: visible !important;
    }
  `;

  function resetMobileViewportScale() {
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) return;
    const baseContent = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no';
    viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1.0');
    requestAnimationFrame(() => {
      viewportMeta.setAttribute('content', baseContent);
    });
  }

  function mountStyleAtEnd() {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = cssText;
    }
    const target = document.body || document.head;
    if (target && style.parentNode !== target) {
      target.appendChild(style);
    }
  }

  mountStyleAtEnd();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountStyleAtEnd);
  }
  window.addEventListener('load', () => {
    mountStyleAtEnd();
    resetMobileViewportScale();
  });
  window.addEventListener('pageshow', () => {
    mountStyleAtEnd();
    resetMobileViewportScale();
  });
  window.addEventListener('orientationchange', () => {
    resetMobileViewportScale();
    setTimeout(() => {
      mountStyleAtEnd();
      resetMobileViewportScale();
    }, 150);
  });
})();
