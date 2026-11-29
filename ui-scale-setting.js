// Standalone Web Setting: 80% Interface Scale (Chrome 80% Zoom Equivalent)
(function applyUiScaleSetting() {
  if (document.getElementById('ui-scale-setting-styles')) return;

  // Set to false to apply 80% on all devices (including Android),
  // or true to keep Android/mobile screens at 100% and scale desktop/tablet to 80%.
  const DESKTOP_ONLY = false;
  const SCALE_FACTOR = 0.8;

  const style = document.createElement('style');
  style.id = 'ui-scale-setting-styles';

  const supportsZoom = 'zoom' in document.documentElement.style;

  if (DESKTOP_ONLY) {
    style.textContent = supportsZoom
      ? `
        @media (min-width: 769px) {
          html {
            zoom: ${SCALE_FACTOR};
          }
        }
      `
      : `
        @media (min-width: 769px) {
          body {
            transform: scale(${SCALE_FACTOR});
            transform-origin: top left;
            width: ${(100 / SCALE_FACTOR).toFixed(4)}%;
          }
        }
      `;
  } else {
    style.textContent = supportsZoom
      ? `
        html {
          zoom: ${SCALE_FACTOR};
        }
      `
      : `
        body {
          transform: scale(${SCALE_FACTOR});
          transform-origin: top left;
          width: ${(100 / SCALE_FACTOR).toFixed(4)}%;
        }
      `;
  }

  document.head.appendChild(style);
})();
