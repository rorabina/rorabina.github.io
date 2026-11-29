// Standalone Web Setting: Adaptive 80% Page Zoom with Fullscreen & Footer Protection
(function applyZoom80Setting() {
  if (document.getElementById('zoom-80-setting-styles')) return;

  // Skip standalone web utilities under /app/ so full-screen clocks/tools stay 1:1
  if (window.location.pathname.startsWith('/app/')) return;

  const style = document.createElement('style');
  style.id = 'zoom-80-setting-styles';
  style.textContent = `
    html {
      zoom: 1 !important;
      height: auto !important;
      min-height: 100% !important;
      overflow-x: clip !important;
      overflow-y: visible !important;
    }

    body {
      zoom: 0.8 !important;
      position: relative !important;
      height: auto !important;
      min-height: 125vh !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: visible !important;
    }

    /* Compensate Mobirise full-screen sections so 100vh fills the 80%-zoomed viewport (100 / 0.8 = 125vh) */
    section.mbr-fullscreen,
    .mbr-fullscreen {
      min-height: 125vh !important;
    }

    /* Ensure the footer never collapses, clips, or gets pushed out of flow */
    section[class*="footer"],
    footer {
      position: relative !important;
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      margin-top: auto !important;
      width: 100% !important;
      z-index: 2 !important;
      overflow: visible !important;
    }

    /* Keep fixed floating controls anchored cleanly to viewport corners */
    nav.navbar,
    #scrollToTop,
    .scrollToTop,
    #pwa-cache-status {
      zoom: 1.25 !important;
    }
  `;
  document.head.appendChild(style);
})();
