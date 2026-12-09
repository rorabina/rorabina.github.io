// Standalone Web Setting: Responsive Viewport & Zoom Mode
(function applyDesktopViewSetting() {
  if (document.getElementById('desktop-view-setting-styles')) return;

  const style = document.createElement('style');
  style.id = 'desktop-view-setting-styles';
  style.textContent = `
    html{
      -webkit-text-size-adjust:100%;
      text-size-adjust:100%;
      overflow-x:clip;
      max-width:100%;
    }
    body{
      overflow-x:clip;
      max-width:100%;
    }
    html[data-rorabina-desktop-mode="wide-desktop"],
    html[data-rorabina-desktop-mode="portrait"],
    html[data-rorabina-desktop-mode="compact-phone"]{
      zoom:1 !important;
    }
    @media (max-width:768px) and (orientation:portrait){
      body{font-size:15px;}
      h1,.display-1{font-size:2.15rem !important;line-height:1.15 !important;}
      h2,.display-2{font-size:1.75rem !important;line-height:1.2 !important;}
      h3,.display-5{font-size:1.35rem !important;line-height:1.25 !important;}
    }
  `;
  document.head.appendChild(style);

  const PORTRAIT_QUERY = '(orientation: portrait)';
  const LANDSCAPE_QUERY = '(orientation: landscape)';
  const WIDE_LANDSCAPE_MIN_WIDTH = 900;
  const RESIZE_DEBOUNCE_MS = 160;
  const VIEWPORT_CONTENT = 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes';

  let resizeTimer = null;
  let isApplyingViewport = false;
  let lastAppliedMode = null;

  function ensureViewportMeta() {
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    return meta;
  }

  function resolveViewportState() {
    const isPortrait = window.matchMedia(PORTRAIT_QUERY).matches;
    const isLandscape = window.matchMedia(LANDSCAPE_QUERY).matches;
    const innerW = window.innerWidth || document.documentElement.clientWidth || 0;
    const innerH = window.innerHeight || document.documentElement.clientHeight || 0;
    const screenW = window.screen?.width || 0;
    const screenH = window.screen?.height || 0;
    const outerW = window.outerWidth || 0;

    const physicallyLandscape = screenW > 0 && screenH > 0 ? screenW > screenH : true;
    const geometricallyLandscape = innerW > innerH;
    const landscapeSpan = Math.max(screenW, screenH, outerW, innerW);

    const isWideLandscape =
      !isPortrait &&
      isLandscape &&
      physicallyLandscape &&
      geometricallyLandscape &&
      landscapeSpan >= WIDE_LANDSCAPE_MIN_WIDTH;

    if (isWideLandscape) {
      return { mode: 'wide-desktop', content: VIEWPORT_CONTENT };
    }

    if (isPortrait && innerW > 0 && innerW <= 768) {
      return { mode: 'compact-phone', content: VIEWPORT_CONTENT };
    }

    return { mode: 'portrait', content: VIEWPORT_CONTENT };
  }

  function syncViewport() {
    if (isApplyingViewport) return;
    isApplyingViewport = true;
    try {
      const meta = ensureViewportMeta();
      const { mode, content } = resolveViewportState();
      const currentAttr = document.documentElement.getAttribute('data-rorabina-desktop-mode');
      const currentMeta = meta.getAttribute('content');

      let changed = false;
      if (currentAttr !== mode || lastAppliedMode !== mode) {
        document.documentElement.setAttribute('data-rorabina-desktop-mode', mode);
        lastAppliedMode = mode;
        changed = true;
      }
      if (currentMeta !== content) {
        meta.setAttribute('content', content);
        changed = true;
      }

      if (changed) {
        window.splitNavSizeSync?.();
        window.rorabinaGlassNav?.syncAllNavTypography?.();
      }
    } finally {
      isApplyingViewport = false;
    }
  }

  function scheduleViewportSync() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(syncViewport, RESIZE_DEBOUNCE_MS);
  }

  syncViewport();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncViewport, { once: true });
  }
  window.addEventListener('load', scheduleViewportSync, { once: true });
  window.addEventListener('resize', scheduleViewportSync);
  window.addEventListener('orientationchange', scheduleViewportSync);

  const portraitMq = window.matchMedia(PORTRAIT_QUERY);
  const landscapeMq = window.matchMedia(LANDSCAPE_QUERY);
  if (portraitMq.addEventListener) {
    portraitMq.addEventListener('change', scheduleViewportSync);
    landscapeMq.addEventListener('change', scheduleViewportSync);
  }
})();