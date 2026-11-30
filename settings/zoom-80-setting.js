// Standalone Web Setting: Uniform 80% Page Zoom, Full-Span Explore Carousel & Persistent Glass Back-to-Top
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

    /* Full-bleed "Explore More" non-loop carousel: Merch starts left, Legal & Terms reaches rightmost edge */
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

    /* Persistent Frosted Glass Back-to-Top (#scrollToTop a) that survives Chrome zoom + refresh */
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
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.04)) !important;
      background-color: rgba(24, 28, 38, 0.42) !important;
      border: 1px solid rgba(255, 255, 255, 0.32) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      border-radius: 50% !important;
      transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.2s ease !important;
    }

    #scrollToTop a:hover,
    .scrollToTop a:hover {
      background-color: rgba(36, 42, 56, 0.56) !important;
      border-color: rgba(255, 255, 255, 0.48) !important;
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

  // Compensate Embla's 0.8x zoom-scaled scroll range so Merch starts flush-left (0px)
  // and Legal & Terms reaches all the way to the rightmost edge with zero trailing black gap
  function syncNonLoopExploreBounds() {
    const viewport = document.querySelector('section[class*="slider04"] .embla__viewport');
    const container = document.querySelector('section[class*="slider04"] .embla__container');
    if (!viewport || !container) return;

    const applyBounds = () => {
      if (container.dataset.zoomBoundSync === '1') return;
      const raw = container.style.transform;
      if (!raw || !raw.includes('translate3d(')) return;

      const match = raw.match(/translate3d\(\s*([-\d.]+)px\s*,/);
      if (!match) return;

      const emblaX = parseFloat(match[1]);
      if (!Number.isFinite(emblaX)) return;

      // Embla calculates negative travel at 0.8x scale; divide by 0.8 and clamp to exact track end
      const maxNegativeTravel = Math.max(0, container.scrollWidth - viewport.clientWidth);
      let correctedX = emblaX > 0 ? 0 : emblaX / ZOOM_FACTOR;
      if (correctedX < -maxNegativeTravel) {
        correctedX = -maxNegativeTravel;
      }
      correctedX = Math.round(correctedX * 100) / 100;

      const updated = raw.replace(/translate3d\(\s*[-\d.]+px\s*,/, `translate3d(${correctedX}px,`);
      if (updated !== raw) {
        container.dataset.zoomBoundSync = '1';
        container.style.transform = updated;
        container.dataset.zoomBoundSync = '0';
      }
    };

    applyBounds();
    if (container.dataset.zoomBoundObserved !== '1') {
      container.dataset.zoomBoundObserved = '1';
      const obs = new MutationObserver(applyBounds);
      obs.observe(container, { attributes: true, attributeFilter: ['style'] });
    }
  }

  function initAll() {
    mountStyleAtEnd();
    syncNonLoopExploreBounds();
  }

  mountStyleAtEnd();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.addEventListener('load', () => {
    initAll();
    setTimeout(syncNonLoopExploreBounds, 120);
    setTimeout(syncNonLoopExploreBounds, 400);
  });
})();
