// Standalone Web Setting: Responsive Desktop Viewport & Zoom Mode
(function applyDesktopViewSetting() {
  if (document.getElementById('desktop-view-setting-styles')) return;

  const style = document.createElement('style');
  style.id = 'desktop-view-setting-styles';
  style.textContent = `
    html{
      -webkit-text-size-adjust:100%;
      text-size-adjust:100%;
      overflow-x:clip;
    }
    body{
      overflow-x:clip;
      max-width:100%;
    }
    html[data-rorabina-desktop-mode="wide-desktop"]{
      zoom:1 !important;
    }
    html[data-rorabina-desktop-mode="compact-phone"]{
      zoom:0.6 !important;
    }
    @media (max-width:768px){
      body{font-size:15px;}
      h1,.display-1{font-size:2.15rem !important;line-height:1.15 !important;}
      h2,.display-2{font-size:1.75rem !important;line-height:1.2 !important;}
      h3,.display-5{font-size:1.35rem !important;line-height:1.25 !important;}
    }
  `;
  document.head.appendChild(style);

  const MOBILE_PORTRAIT_QUERY = '(max-width: 768px) and (orientation: portrait)';
  const LANDSCAPE_QUERY = '(orientation: landscape) and (max-width: 1199.98px)';
  const WIDE_LANDSCAPE_MIN_WIDTH = 1024;
  const RESIZE_DEBOUNCE_MS = 140;
  const SETTLE_DELAY_MS = 180;

  let resizeTimer = null;
  let settleTimer = null;
  let isApplyingViewport = false;
  let lastAppliedMode = null;
  let lastViewportContent = null;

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
    const isPortraitPhone = window.matchMedia(MOBILE_PORTRAIT_QUERY).matches;
    const isLandscape = window.matchMedia(LANDSCAPE_QUERY).matches;
    const width = window.innerWidth || document.documentElement.clientWidth || 0;
    const screenWidth = window.screen?.width || 0;
    const isWideLandscape = isLandscape && (width >= WIDE_LANDSCAPE_MIN_WIDTH || screenWidth >= WIDE_LANDSCAPE_MIN_WIDTH);

    if (isWideLandscape) {
      return {
        mode: 'wide-desktop',
        content: 'width=1280, initial-scale=1.0, shrink-to-fit=no'
      };
    }
    if (isPortraitPhone) {
      return {
        mode: 'compact-phone',
        content: 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes'
      };
    }
    return {
      mode: 'portrait',
      content: 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes'
    };
  }

  function syncViewport(forceDispatchResize = false) {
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
      if (currentMeta !== content || lastViewportContent !== content) {
        meta.setAttribute('content', content);
        lastViewportContent = content;
        changed = true;
      }

      if ((changed || forceDispatchResize) && !window.matchMedia(MOBILE_PORTRAIT_QUERY).matches) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          window.dispatchEvent(new Event('resize'));
        }, SETTLE_DELAY_MS);
      }
    } finally {
      isApplyingViewport = false;
    }
  }

  function scheduleViewportSync(forceDispatchResize = false) {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      syncViewport(forceDispatchResize);
    }, RESIZE_DEBOUNCE_MS);
  }

  syncViewport(false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => syncViewport(false), { once: true });
  }
  window.addEventListener('load', () => scheduleViewportSync(false), { once: true });
  window.addEventListener('resize', () => scheduleViewportSync(false));
  window.addEventListener('orientationchange', () => scheduleViewportSync(true));

  const portraitMq = window.matchMedia(MOBILE_PORTRAIT_QUERY);
  const landscapeMq = window.matchMedia(LANDSCAPE_QUERY);
  if (portraitMq.addEventListener) {
    portraitMq.addEventListener('change', () => scheduleViewportSync(false));
    landscapeMq.addEventListener('change', () => scheduleViewportSync(false));
  }
})();
