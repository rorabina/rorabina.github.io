// Standalone Web Setting: Uniform 80% Page Zoom & Inner-Card Text Alignment
(function applyZoom80Setting() {
  if (document.getElementById('zoom-80-setting-styles')) return;

  // Skip standalone web utilities under /app/ so full-screen clocks/tools stay 1:1
  if (window.location.pathname.startsWith('/app/')) return;

  const style = document.createElement('style');
  style.id = 'zoom-80-setting-styles';
  style.textContent = `
    html {
      zoom: 0.8 !important;
      height: auto !important;
      min-height: 100% !important;
      overflow-x: clip !important;
      overflow-y: visible !important;
    }

    body {
      display: block !important;
      height: auto !important;
      min-height: 100% !important;
      overflow: visible !important;
    }

    /* Restore full-screen height for Mobirise .mbr-fullscreen blocks (100vh / 0.8 = 125vh), excluding slider3 */
    section.mbr-fullscreen:not(#slider03-hp):not(.slider3),
    .mbr-fullscreen:not(#slider03-hp):not(.slider3) {
      min-height: 125vh !important;
    }

    /* Keep slider03-hp sized cleanly without grey letterboxing bars */
    section#slider03-hp,
    section#slider03-hp.slider3 {
      min-height: 0 !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      background-color: #000000 !important;
    }

    /* Lock outer containers to standard Bootstrap .container widths across all viewports */
    section[class*="header"] .container-fluid,
    section[class*="header"] .container,
    section#slider03-hp .carousel-item .container-fluid,
    section#slider03-hp .carousel-item .container,
    section#slider03-hp .carousel-caption {
      width: 100% !important;
      max-width: 1320px !important;
      margin-left: auto !important;
      margin-right: auto !important;
      box-sizing: border-box !important;
    }

    /* 1. Align Hero "Site Last Updated / Rabina Standard Time" right edge with inner text of "Travelogues..." card */
    section[class*="header"] .container-fluid,
    section[class*="header"] .container {
      padding-left: 12px !important;
      padding-right: clamp(24px, 2.8vw, 40px) !important;
    }

    /* 2. Align "For Heehaw" text & button left edge with inner text/button of "Countdown to the First Annual Rocket Launch..." card */
    section#slider03-hp .carousel-item .container-fluid,
    section#slider03-hp .carousel-item .container,
    section#slider03-hp .carousel-caption {
      padding-left: clamp(28px, 3.6vw, 52px) !important;
      padding-right: clamp(28px, 3.6vw, 52px) !important;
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

    @media (max-width: 1399.98px) {
      section[class*="header"] .container-fluid,
      section[class*="header"] .container,
      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        max-width: 1140px !important;
      }
    }

    @media (max-width: 1199.98px) {
      section[class*="header"] .container-fluid,
      section[class*="header"] .container,
      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        max-width: 960px !important;
      }
    }

    @media (max-width: 991.98px) {
      section[class*="header"] .container-fluid,
      section[class*="header"] .container,
      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        max-width: 720px !important;
      }
    }

    @media (max-width: 767.98px) {
      section[class*="header"] .container-fluid,
      section[class*="header"] .container,
      section#slider03-hp .carousel-item .container-fluid,
      section#slider03-hp .carousel-item .container,
      section#slider03-hp .carousel-caption {
        max-width: 540px !important;
        padding-left: 20px !important;
        padding-right: 20px !important;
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
  document.head.appendChild(style);
})();
