// Standalone Web Setting: Uniform 80% Page Zoom & Section-Specific Layout Preservation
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

    /* Preserve full uncropped background media & zero letterboxing on section#slider03-hp.slider3 */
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

    /* Desktop (>= 992px): Align section#slider03-hp.slider3 caption edges with inner card edges */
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

    /* Keep "Explore More" carousel full-bleed at 1:1 scale (0.8 * 1.25 = 1) so cards span edge-to-edge without loop gaps */
    section[class*="slider04"] {
      zoom: 1.25 !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: clip !important;
    }

    section[class*="slider04"] .embla,
    section[class*="slider04"] .embla__viewport {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    /* Apply exact frosted glass effect (matching navbar & back-to-top button) to "Explore More" arrow buttons */
    section[class*="slider04"] .embla__button,
    section[class*="slider04"] .embla__button--prev,
    section[class*="slider04"] .embla__button--next {
      background: rgba(255, 255, 255, 0.025) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      color: #ffffff !important;
      opacity: 1 !important;
      transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.2s ease !important;
    }

    section[class*="slider04"] .embla__button:hover,
    section[class*="slider04"] .embla__button--prev:hover,
    section[class*="slider04"] .embla__button--next:hover {
      background: rgba(255, 255, 255, 0.05) !important;
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    section[class*="slider04"] .embla__button .mobi-mbri,
    section[class*="slider04"] .embla__button span {
      color: #ffffff !important;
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
