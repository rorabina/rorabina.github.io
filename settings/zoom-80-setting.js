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

    /* Keep "Explore More" carousel in the same zoom coordinate space so Embla Prev/Next steps & loop spacing align cleanly on Windows & Android */
    section[class*="slider04"],
    section[class*="slider04"] .embla,
    section[class*="slider04"] .embla__viewport {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    /* Apply exact frosted glass effect (matching navbar & back-to-top button) to "Explore More" arrow buttons */
    html body section[class*="slider04"] .embla .embla__button,
    html body section[class*="slider04"] .embla .embla__button--prev,
    html body section[class*="slider04"] .embla .embla__button--next {
      background: rgba(255, 255, 255, 0.025) !important;
      background-color: rgba(255, 255, 255, 0.025) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      border-radius: 50% !important;
      color: #ffffff !important;
      opacity: 1 !important;
      isolation: isolate !important;
      transform: translateZ(0);
      transition: background-color 0.25s ease, border-color 0.25s ease !important;
    }

    html body section[class*="slider04"] .embla .embla__button::before,
    html body section[class*="slider04"] .embla .embla__button::after {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
    }

    html body section[class*="slider04"] .embla .embla__button:hover,
    html body section[class*="slider04"] .embla .embla__button--prev:hover,
    html body section[class*="slider04"] .embla .embla__button--next:hover {
      background: rgba(255, 255, 255, 0.05) !important;
      background-color: rgba(255, 255, 255, 0.05) !important;
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    html body section[class*="slider04"] .embla .embla__button .mobi-mbri,
    html body section[class*="slider04"] .embla .embla__button span,
    html body section[class*="slider04"] .embla .embla__button svg {
      background: transparent !important;
      background-color: transparent !important;
      color: #ffffff !important;
      fill: #ffffff !important;
    }

    /* Strip outer wrapper box on #scrollToTop so only the inner circle <a> gets the glass effect (no double/stretched overlay on Android) */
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
      background: rgba(255, 255, 255, 0.025) !important;
      background-color: rgba(255, 255, 255, 0.025) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      border-radius: 50% !important;
      isolation: isolate !important;
      transform: translateZ(0) !important;
      will-change: backdrop-filter !important;
    }

    #scrollToTop a:hover,
    .scrollToTop a:hover {
      background: rgba(255, 255, 255, 0.05) !important;
      background-color: rgba(255, 255, 255, 0.05) !important;
      border-color: rgba(255, 255, 255, 0.42) !important;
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

  // Force Embla carousel ("Explore More") to recalculate loop spacing once zoom & layout settle on page refresh
  function syncCarouselAfterRefresh() {
    window.dispatchEvent(new Event('resize'));
  }

  if (document.readyState === 'complete') {
    setTimeout(syncCarouselAfterRefresh, 120);
  } else {
    window.addEventListener('load', () => {
      syncCarouselAfterRefresh();
      setTimeout(syncCarouselAfterRefresh, 180);
      setTimeout(syncCarouselAfterRefresh, 500);
    });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => setTimeout(syncCarouselAfterRefresh, 80));
  }
})();
