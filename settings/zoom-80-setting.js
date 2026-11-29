// Standalone Web Setting: Uniform 80% Page Zoom (Includes Navbar, Back-to-Top & Footer)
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

    /* Prevent slider letterboxing bars on section#slider03-hp.slider3 */
    section#slider03-hp,
    section#slider03-hp.slider3 {
      min-height: 0 !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      background-color: #000000 !important;
    }

    /* Keep footer visible in normal block flow */
    section[class*="footer"],
    footer {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      position: relative !important;
      width: 100% !important;
    }
  `;
  document.head.appendChild(style);
})();
