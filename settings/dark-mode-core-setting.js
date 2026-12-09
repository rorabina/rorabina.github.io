// Standalone Web Setting Module: Dark Mode State, System Sync & Core Controller
(function initDarkModeCoreSetting() {
  if (window.rorabinaDarkMode) return;

  const STORAGE_KEY = 'rorabina_dark_mode'; // 'on' | 'off' | 'system'
  const DARK_CLASS = 'rorabina-dark-active';
  const listeners = new Set();

  const mediaQuery = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  function getPreference() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      return (val === 'on' || val === 'off' || val === 'system') ? val : 'system';
    } catch (_) {
      return 'system';
    }
  }

  function isSystemDark() {
    return Boolean(mediaQuery && mediaQuery.matches);
  }

  function resolveIsDark(pref = getPreference()) {
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return isSystemDark();
  }

  function applyCoreState(pref = getPreference()) {
    const isDark = resolveIsDark(pref);
    const root = document.documentElement;
    if (root) {
      root.classList.toggle(DARK_CLASS, isDark);
      root.setAttribute('data-rorabina-theme-pref', pref);
      root.setAttribute('data-rorabina-theme-resolved', isDark ? 'dark' : 'light');
    }

    listeners.forEach((fn) => {
      try {
        fn({ pref, isDark });
      } catch (_) {}
    });
  }

  function setPreference(pref) {
    if (pref !== 'on' && pref !== 'off' && pref !== 'system') return;
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch (_) {}
    applyCoreState(pref);
  }

  function onChange(callback) {
    if (typeof callback !== 'function') return () => {};
    listeners.add(callback);
    return () => listeners.delete(callback);
  }

  window.rorabinaDarkMode = {
    STORAGE_KEY,
    DARK_CLASS,
    getPreference,
    setPreference,
    resolveIsDark,
    applyCoreState,
    onChange
  };

  applyCoreState(getPreference());

  if (mediaQuery) {
    const handleSystemChange = () => {
      if (getPreference() === 'system') {
        applyCoreState('system');
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleSystemChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleSystemChange);
    }
  }
})();