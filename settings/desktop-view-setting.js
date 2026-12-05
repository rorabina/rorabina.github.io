// Standalone Setting: Desktop viewport (1280px) in Android/mobile landscape, reverting cleanly on portrait
(function applyDesktopViewSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const LANDSCAPE_VIEWPORT = 'width=1280, initial-scale=1.0, shrink-to-fit=no';
  const STYLE_ID = 'desktop-view-setting-style';
  const mediaQuery = window.matchMedia('(orientation: landscape) and (max-width: 1199.98px)');

  let originalViewport = null;
  let settleTimer = null;

  function ensureOverrideStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html[data-rorabina-desktop-view="true"] {
        zoom: 1 !important;
      }
    `;
    (document.body || document.head).appendChild(style);
  }

  function syncViewport() {
    const meta = document.querySelector('meta[name="viewport"]');
    if (!meta) return;

    if (originalViewport === null) {
      originalViewport =
        meta.getAttribute('content') ||
        'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no';
    }

    ensureOverrideStyle();

    const isLandscapeMobile = mediaQuery.matches;
    const targetContent = isLandscapeMobile ? LANDSCAPE_VIEWPORT : originalViewport;

    if (meta.getAttribute('content') !== targetContent) {
      meta.setAttribute('content', targetContent);
    }

    document.documentElement.setAttribute(
      'data-rorabina-desktop-view',
      isLandscapeMobile ? 'true' : 'false'
    );

    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new UIEvent('resize', { bubbles: true, cancelable: false }));
      });
    }, 150);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncViewport);
  } else {
    syncViewport();
  }

  window.addEventListener('load', syncViewport);
  window.addEventListener('pageshow', syncViewport);
  window.addEventListener('orientationchange', () => {
    setTimeout(syncViewport, 120);
  });

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', syncViewport);
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(syncViewport);
  }
})();
