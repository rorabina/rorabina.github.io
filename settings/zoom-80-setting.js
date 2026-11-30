// Standalone Web Setting: Uniform 80% Page Zoom & Wide-Viewport Carousel / Slider Framing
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

    /* Prevent wide-viewport cropping on section#slider03-hp ("For Heehaw") when sidebar is closed */
    @media (min-width: 1200px) {
      section#slider03-hp .carousel-item,
      section#slider03-hp .carousel-item .item-wrapper,
      section#slider03-hp .carousel-item img {
        min-height: clamp(560px, 46vw, 880px) !important;
        object-fit: cover !important;
        object-position: center 30% !important;
      }
    }

    /* Prevent gap between Legal & Terms and Merch in "Explore More" carousel on wide/full viewports */
    section[class*="slider04"] .embla,
    section[class*="slider04"] .embla__viewport,
    section[class*="features"] .embla,
    section[class*="features"] .embla__viewport {
      max-width: 1480px !important;
      margin-left: auto !important;
      margin-right: auto !important;
      overflow: hidden !important;
    }

    /* Desktop (>= 992px): Align "For Heehaw" text & button with inner text/button of Countdown card */
    @media (min-width: 992px) {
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
