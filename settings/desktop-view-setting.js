// Standalone Setting: Desktop viewport in landscape without inflating narrow phone layouts
(function applyDesktopViewSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'desktop-view-setting-style';
  const landscapeQuery = window.matchMedia('(orientation: landscape) and (max-width: 1199.98px)');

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

  function getLandscapeViewport() {
    // Wider screens (tablets/Nest Hub) handle 1280px cleanly; narrow phones use a tighter desktop width
    const isWideLandscape = window.innerWidth >= 900 || window.screen.width >= 900;
    return isWideLandscape
      ? 'width=1280, initial-scale=1.0, shrink-to-fit=no'
      : 'width=1024, initial-scale=1.0, shrink-to-fit=no';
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

    const isLandscapeMobile = landscapeQuery.matches;
    const targetContent = isLandscapeMobile ? getLandscapeViewport() : originalViewport;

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

  if (typeof landscapeQuery.addEventListener === 'function') {
    landscapeQuery.addEventListener('change', syncViewport);
  } else if (typeof landscapeQuery.addListener === 'function') {
    landscapeQuery.addListener(syncViewport);
  }
})();
