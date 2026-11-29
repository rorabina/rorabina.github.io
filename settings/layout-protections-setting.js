// Standalone Web Setting: PWA Viewport, Selection, Touch & Clipboard Locks
(function applyLayoutProtectionsSetting() {
  // 1. Force Disable Mobile Zooming (Viewport Lock)
  const zoomLockViewportContent = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no';
  let viewportMeta = document.querySelector('meta[name="viewport"]');
  if (viewportMeta) {
    viewportMeta.setAttribute('content', zoomLockViewportContent);
  } else {
    viewportMeta = document.createElement('meta');
    viewportMeta.name = 'viewport';
    viewportMeta.content = zoomLockViewportContent;
    document.head.appendChild(viewportMeta);
  }

  // 2. Inject PWA Selection & Touch Locks (Zero CSS background overrides)
  if (!document.getElementById('layout-protections')) {
    const style = document.createElement('style');
    style.id = 'layout-protections';
    style.textContent = `
      *, html, body {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
        touch-action: manipulation;
        -webkit-text-size-adjust: 100%;
      }
      input, textarea {
        -webkit-user-select: text !important;
        -moz-user-select: text !important;
        -ms-user-select: text !important;
        user-select: text !important;
      }
    `;
    document.head.appendChild(style);
  }

  // 3. Anti-Zoom Touch & Clipboard/Context Locks
  if (!window.__rorabinaAntiZoomAndCopyLockBound) {
    window.__rorabinaAntiZoomAndCopyLockBound = true;

    document.addEventListener('touchmove', function (event) {
      if (event.scale !== 1 && event.scale !== undefined) {
        event.preventDefault();
      }
    }, { passive: false });

    let lastTouchEnd = 0;
    document.addEventListener('touchend', function (event) {
      const now = (new Date()).getTime();
      if (now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    }, false);

    document.addEventListener('copy', (e) => e.preventDefault());
    document.addEventListener('cut', (e) => e.preventDefault());
    document.addEventListener('paste', (e) => e.preventDefault());
    document.addEventListener('contextmenu', (e) => e.preventDefault());
  }
})();
