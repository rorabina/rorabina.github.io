// Standalone Web Setting: PWA Offline Opt-In, Completion State & Badge Sync
(function applyPwaStateSetting() {
  const OPT_IN_KEY = 'pwa_offline_opt_in';
  const FULLY_CACHED_KEY = 'pwa_fully_cached';
  const CACHED_VERSION_KEY = 'pwa_cached_bundle_version';
  const CACHED_FILES_KEY = 'pwa_cached_manifest_files';

  function hasOptIn() {
    try {
      return localStorage.getItem(OPT_IN_KEY) === 'yes';
    } catch (_) {
      return false;
    }
  }

  function setOptIn(val) {
    try {
      if (val) {
        localStorage.setItem(OPT_IN_KEY, 'yes');
      } else {
        localStorage.removeItem(OPT_IN_KEY);
      }
    } catch (_) {}
    syncBadgeState();
  }

  function isFullyCached() {
    try {
      return localStorage.getItem(FULLY_CACHED_KEY) === 'true';
    } catch (_) {
      return false;
    }
  }

  function markFullyCached() {
    try {
      localStorage.setItem(FULLY_CACHED_KEY, 'true');
    } catch (_) {}
    syncBadgeState();
  }

  function clearOfflineState() {
    try {
      localStorage.removeItem(FULLY_CACHED_KEY);
      localStorage.removeItem(OPT_IN_KEY);
      localStorage.removeItem(CACHED_VERSION_KEY);
      localStorage.removeItem(CACHED_FILES_KEY);
    } catch (_) {}
    syncBadgeState();
  }

  function isStandaloneApp() {
    const standaloneDisplay =
      window.matchMedia &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches ||
        window.matchMedia('(display-mode: window-controls-overlay)').matches);
    const iosStandalone = Boolean(window.navigator && window.navigator.standalone);
    const androidTwa =
      typeof document.referrer === 'string' && document.referrer.startsWith('android-app://');
    const nativeShell =
      Boolean(window.Capacitor) ||
      Boolean(window.cordova) ||
      Boolean(window.__RORABINA_NATIVE_APP__);
    return Boolean(standaloneDisplay || iosStandalone || androidTwa || nativeShell);
  }

  function syncBadgeState() {
    const btn = document.getElementById('split-download-toggle-btn');
    if (!btn) return;
    if (!isStandaloneApp()) {
      btn.classList.remove('has-update');
      return;
    }
    btn.classList.toggle('has-update', !isFullyCached());
  }

  window.rorabinaPwaState = {
    OPT_IN_KEY,
    FULLY_CACHED_KEY,
    hasOptIn,
    setOptIn,
    isFullyCached,
    markFullyCached,
    clearOfflineState,
    isStandaloneApp,
    syncBadgeState
  };

  if (window.rorabinaCacheManager && typeof window.rorabinaCacheManager.onChange === 'function') {
    window.rorabinaCacheManager.onChange((ev) => {
      if (ev === 'deleted' || ev === 'cancelled') {
        clearOfflineState();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncBadgeState);
  } else {
    syncBadgeState();
  }
  window.addEventListener('load', syncBadgeState);
})();