// Standalone Web Setting: Uniform 80% Page Zoom & Right-Edge Flush Explore Carousel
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

    /* Full-bleed "Explore More" viewport so the last card can reach the rightmost edge */
    section[class*="slider04"],
    section[class*="slider04"] .embla,
    section[class*="slider04"] .embla__viewport {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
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

  // Scale Embla's 0.8x zoom-compressed negative travel so the last card (Legal & Terms)
  // reaches flush to the rightmost edge of the display with zero trailing gap
  function syncExploreRightEdge() {
    const viewport = document.querySelector('section[class*="slider04"] .embla__viewport');
    const container = document.querySelector('section[class*="slider04"] .embla__container');
    if (!viewport || !container) return;

    const applyRightFlush = () => {
      if (container.dataset.zoomRightSync === '1') return;
      const raw = container.style.transform;
      if (!raw || !raw.includes('translate3d(')) return;

      const match = raw.match(/translate3d\(\s*([-\d.]+)px\s*,/);
      if (!match) return;

      const emblaX = parseFloat(match[1]);
      if (!Number.isFinite(emblaX) || emblaX >= 0) return;

      const slides = container.querySelectorAll('.embla__slide');
      const lastSlide = slides[slides.length - 1];
      if (!lastSlide) return;

      // Exact unzoomed distance required for the right edge of Legal & Terms to meet the right edge of the viewport
      const trackEnd = lastSlide.offsetLeft + lastSlide.offsetWidth;
      const exactRightFlush = Math.max(0, trackEnd - viewport.clientWidth);
      if (exactRightFlush <= 0) return;

      // Embla computes its max negative travel at 0.8x (or 0.64x) of exactRightFlush; scale proportionally and clamp at exactRightFlush
      const scaledX = Math.max(-exactRightFlush, emblaX / ZOOM_FACTOR);
      const correctedX = Math.round(scaledX * 100) / 100;

      const updated = raw.replace(/translate3d\(\s*[-\d.]+px\s*,/, `translate3d(${correctedX}px,`);
      if (updated !== raw) {
        container.dataset.zoomRightSync = '1';
        container.style.transform = updated;
        container.dataset.zoomRightSync = '0';
      }
    };

    applyRightFlush();
    if (container.dataset.zoomRightObserved !== '1') {
      container.dataset.zoomRightObserved = '1';
      const obs = new MutationObserver(applyRightFlush);
      obs.observe(container, { attributes: true, attributeFilter: ['style'] });
    }
  }

  function initAll() {
    mountStyleAtEnd();
    syncExploreRightEdge();
  }

  mountStyleAtEnd();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.addEventListener('load', () => {
    initAll();
    setTimeout(syncExploreRightEdge, 150);
    setTimeout(syncExploreRightEdge, 450);
  });
})();
