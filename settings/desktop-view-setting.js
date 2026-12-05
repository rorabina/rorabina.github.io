// Standalone Setting: 1280px desktop viewport on wide landscape screens, compact smaller scale on narrow phones
(function applyDesktopViewSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const DESKTOP_VIEWPORT = 'width=1280, initial-scale=1.0, shrink-to-fit=no';
  const STYLE_ID = 'desktop-view-setting-style';
  const landscapeQuery = window.matchMedia('(orientation: landscape) and (max-width: 1199.98px)');

  let originalViewport = null;
  let settleTimer = null;

  function ensureOverrideStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      /* Wide landscape (tablets / Nest Hub Max): use 1280px desktop viewport at 1x zoom */
      html[data-rorabina-desktop-mode="wide-desktop"] {
        zoom: 1 !important;
      }

      /* Narrow phone landscape (< 900px): keep normal viewport width and shrink zoom so elements look smaller */
      html[data-rorabina-desktop-mode="compact-phone"] {
        zoom: 0.6 !important;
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

    const isLandscape = landscapeQuery.matches;
    const isWideLandscape = isLandscape && (window.innerWidth >= 900 || window.screen.width >= 900);

    const mode = !isLandscape
      ? 'portrait'
      : isWideLandscape
        ? 'wide-desktop'
        : 'compact-phone';

    const targetContent = isWideLandscape ? DESKTOP_VIEWPORT : originalViewport;

    if (meta.getAttribute('content') !== targetContent) {
      meta.setAttribute('content', targetContent);
    }

    document.documentElement.setAttribute('data-rorabina-desktop-mode', mode);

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
