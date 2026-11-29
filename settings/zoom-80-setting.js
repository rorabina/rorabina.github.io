// Standalone Web Setting: Uniform 80% Page Zoom (Restores Fullscreen Blocks, Slider Alignment & Footer)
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

    /* Align "For Heehaw" slider caption edges with standard Mobirise .container blocks (e.g. Countdown section) */
    section#slider03-hp .carousel-caption,
    section#slider03-hp .container-fluid,
    section#slider03-hp .container {
      left: 0 !important;
      right: 0 !important;
      width: 100% !important;
      max-width: 1320px !important;
      margin-left: auto !important;
      margin-right: auto !important;
      padding-left: calc(var(--bs-gutter-x, 1.5rem) * 0.5) !important;
      padding-right: calc(var(--bs-gutter-x, 1.5rem) * 0.5) !important;
    }

    @media (max-width: 1399.98px) {
      section#slider03-hp .carousel-caption,
      section#slider03-hp .container-fluid,
      section#slider03-hp .container {
        max-width: 1140px !important;
      }
    }

    @media (max-width: 1199.98px) {
      section#slider03-hp .carousel-caption,
      section#slider03-hp .container-fluid,
      section#slider03-hp .container {
        max-width: 960px !important;
      }
    }

    @media (max-width: 991.98px) {
      section#slider03-hp .carousel-caption,
      section#slider03-hp .container-fluid,
      section#slider03-hp .container {
        max-width: 720px !important;
      }
    }

    @media (max-width: 767.98px) {
      section#slider03-hp .carousel-caption,
      section#slider03-hp .container-fluid,
      section#slider03-hp .container {
        max-width: 540px !important;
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
