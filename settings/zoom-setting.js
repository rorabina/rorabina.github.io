// Standalone Web Setting: 80% Zoom, Section Layout Preservation & Compact Desktop-Like Landscape Scale
(function applyZoomSetting() {
  // Skip standalone web utilities under /app/ so full-screen clocks/tools stay 1:1
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'zoom-setting-styles';
  const ZOOM_FACTOR = 0.8;
  const LANDSCAPE_ZOOM = 0.64;
  let resizeTimer = null;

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

    /* Keep #features017-jm Embla carousel centered and balanced across narrow & zoomed viewports */
    section#features017-jm {
      overflow-x: clip !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }

    section#features017-jm .container,
    section#features017-jm .container-fluid,
    section#features017-jm .embla {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: auto !important;
      margin-right: auto !important;
      box-sizing: border-box !important;
    }

    /* Tablet & Desktop (>= 992px): keep hero display headings & timestamp blocks proportionate */
    @media (min-width: 992px) and (max-width: 1366px) {
      section:not([class*="menu"]):not([class*="footer"]) h1,
      section:not([class*="menu"]):not([class*="footer"]) .mbr-section-title {
        font-size: clamp(2.1rem, 3.2vw, 3.25rem) !important;
        line-height: 1.15 !important;
      }

      section:not([class*="menu"]):not([class*="footer"]) .display-7,
      section:not([class*="menu"]):not([class*="footer"]) [id*="clock"],
      section:not([class*="menu"]):not([class*="footer"]) [class*="clock"],
      section:not([class*="menu"]):not([class*="footer"]) [id*="updated"],
      section:not([class*="menu"]):not([class*="footer"]) [class*="updated"] {
        font-size: 0.95rem !important;
        line-height: 1.45 !important;
      }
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

    /* Android/Mobile Landscape: compact desktop-like scale and 2-up card rows */
    @media (orientation: landscape) and (max-width: 1199.98px) {
      html {
        zoom: ${LANDSCAPE_ZOOM} !important;
      }

      section.mbr-fullscreen:not(#slider03-hp):not(.slider3),
      .mbr-fullscreen:not(#slider03-hp):not(.slider3) {
        min-height: 156.25vh !important;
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
    section:not(#features017-jm),
    section:not(#features017-jm) .container,
    section:not(#features017-jm) .container-fluid,
    section:not(#features017-jm) .row,
    section:not(#features017-jm) [class*="col-"],
    section:not(#features017-jm) .card,
    section:not(#features017-jm) .card-wrapper,
    section:not(#features017-jm) .item,
    section:not(#features017-jm) .item-wrapper,
    section:not(#features017-jm) .content-wrap,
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

  function syncEmblaCarousel() {
    const emblaEl = document.querySelector('#features017-jm .embla');
    if (!emblaEl) return;
    if (typeof window.EmblaCarousel === 'function') {
      const api = window.EmblaCarousel.getInstance?.(emblaEl) || window.EmblaCarousel(emblaEl);
      api?.reInit?.();
    }
  }

  function triggerCarouselLayoutSync() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      requestAnimationFrame(() => {
        window.dispatchEvent(new UIEvent('resize', { bubbles: true, cancelable: false }));
        syncEmblaCarousel();
      });
    }, 80);
  }

  function observeCarouselResize() {
    if (typeof ResizeObserver === 'undefined') return;
    const target = document.getElementById('features017-jm') || document.documentElement;
    if (!target || target.dataset.zoomResizeObserved === 'true') return;
    target.dataset.zoomResizeObserved = 'true';
    const ro = new ResizeObserver(() => {
      triggerCarouselLayoutSync();
    });
    ro.observe(target);
  }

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
    observeCarouselResize();
  }

  mountStyleAtEnd();
  triggerCarouselLayoutSync();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      mountStyleAtEnd();
      triggerCarouselLayoutSync();
    });
  }
  window.addEventListener('load', () => {
    mountStyleAtEnd();
    resetMobileViewportScale();
    triggerCarouselLayoutSync();
    setTimeout(triggerCarouselLayoutSync, 350);
  });
  window.addEventListener('pageshow', () => {
    mountStyleAtEnd();
    resetMobileViewportScale();
    triggerCarouselLayoutSync();
  });
  window.addEventListener('orientationchange', () => {
    resetMobileViewportScale();
    setTimeout(() => {
      mountStyleAtEnd();
      resetMobileViewportScale();
      triggerCarouselLayoutSync();
    }, 150);
  });
})();
