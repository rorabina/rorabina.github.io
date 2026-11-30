// Standalone Web Setting: Uniform 80% Page Zoom & Precision Glass / Carousel Alignment
(function applyZoom80Setting() {
  // Skip standalone web utilities under /app/ so full-screen clocks/tools stay 1:1
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'zoom-80-setting-styles';
  const ZOOM_FACTOR = 0.8;

  const cssText = `
    html {
      zoom: ${ZOOM_FACTOR} !important;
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

    /* Desktop (>= 992px) ONLY: Preserve uncropped background media & caption alignment on section#slider03-hp.slider3 (Android < 992px keeps original setting) */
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

    /* Full-bleed "Explore More" carousel: start first card (Merch) on the left side instead of centered */
    section[class*="slider04"],
    section[class*="slider04"] .embla,
    section[class*="slider04"] .embla__viewport {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    section[class*="slider04"] .embla__viewport {
      padding-left: 24px !important;
      padding-right: 24px !important;
      box-sizing: border-box !important;
    }

    section[class*="slider04"] .embla__container {
      display: flex !important;
      justify-content: flex-start !important;
      margin-left: 0 !important;
      padding-left: 0 !important;
    }

    /* Exact navbar ::before frosted glass structure on "Explore More" Prev/Next arrow buttons */
    section[class*="slider04"] .embla .embla__button,
    section[class*="slider04"] .embla .embla__button--prev,
    section[class*="slider04"] .embla .embla__button--next {
      position: absolute !important;
      overflow: hidden !important;
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      border-radius: 50% !important;
      color: #ffffff !important;
      opacity: 1 !important;
      z-index: 10 !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    section[class*="slider04"] .embla .embla__button::before,
    section[class*="slider04"] .embla .embla__button--prev::before,
    section[class*="slider04"] .embla .embla__button--next::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 50% !important;
      background: rgba(255, 255, 255, 0.025) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      z-index: -1 !important;
      pointer-events: none !important;
      transition: background-color 0.25s ease !important;
    }

    section[class*="slider04"] .embla .embla__button:hover,
    section[class*="slider04"] .embla .embla__button--prev:hover,
    section[class*="slider04"] .embla .embla__button--next:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
      background: transparent !important;
      background-color: transparent !important;
    }

    section[class*="slider04"] .embla .embla__button:hover::before,
    section[class*="slider04"] .embla .embla__button--prev:hover::before,
    section[class*="slider04"] .embla .embla__button--next:hover::before {
      background: rgba(255, 255, 255, 0.05) !important;
    }

    section[class*="slider04"] .embla .embla__button .mobi-mbri,
    section[class*="slider04"] .embla .embla__button span,
    section[class*="slider04"] .embla .embla__button svg {
      position: relative !important;
      z-index: 1 !important;
      background: transparent !important;
      background-color: transparent !important;
      color: #ffffff !important;
      fill: #ffffff !important;
      opacity: 1 !important;
    }

    /* Exact navbar ::before frosted glass structure on Back-to-Top (#scrollToTop a) so blur never drops on refresh */
    #scrollToTop,
    .scrollToTop {
      background: transparent !important;
      background-color: transparent !important;
      border: none !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      width: auto !important;
      height: auto !important;
      padding: 0 !important;
      pointer-events: none !important;
    }

    #scrollToTop a,
    .scrollToTop a {
      pointer-events: auto !important;
      position: relative !important;
      overflow: hidden !important;
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      border-radius: 50% !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    #scrollToTop a::before,
    .scrollToTop a::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 50% !important;
      background: rgba(255, 255, 255, 0.025) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      z-index: -1 !important;
      pointer-events: none !important;
      transition: background-color 0.25s ease !important;
    }

    #scrollToTop a:hover,
    .scrollToTop a:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
      background: transparent !important;
      background-color: transparent !important;
    }

    #scrollToTop a:hover::before,
    .scrollToTop a:hover::before {
      background: rgba(255, 255, 255, 0.05) !important;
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

  // Align Embla "Explore More" so Merch starts on the leftmost side (removing centered initial offset)
  function alignExploreCarouselLeft() {
    const container = document.querySelector('section[class*="slider04"] .embla__container');
    if (!container) return;

    const raw = container.style.transform;
    if (!raw || !raw.includes('translate3d(')) return;

    const match = raw.match(/translate3d\(\s*([-\d.]+)px\s*,/);
    if (!match) return;

    const currentX = parseFloat(match[1]);
    // On initial load Embla centers Merch with a large positive X offset (~300px–600px); snap positive offsets to 0px so Merch sits flush-left
    if (Number.isFinite(currentX) && currentX > 0) {
      container.style.transform = raw.replace(/translate3d\(\s*[-\d.]+px\s*,/, 'translate3d(0px,');
    }
  }

  function initAll() {
    mountStyleAtEnd();
    alignExploreCarouselLeft();
  }

  mountStyleAtEnd();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.addEventListener('load', () => {
    initAll();
    setTimeout(alignExploreCarouselLeft, 120);
    setTimeout(alignExploreCarouselLeft, 400);
  });
})();
