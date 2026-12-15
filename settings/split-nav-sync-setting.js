// Standalone Web Setting: Split Navbar Lifecycle & Viewport Resync
(function applySplitNavSyncSetting() {
  function getSyncDeps() {
    const builder = window.rorabinaSplitNavBuilder || {};
    const glass = window.rorabinaGlassNav || {};
    const bottomBarId = builder.bottomBarId || glass.bottomBarId || 'split-bottom-nav-bar';
    return {
      bottomBarId,
      styleNavbarPill: builder.styleNavbarPill || (() => false),
      syncAllNavTypography: glass.syncAllNavTypography || (() => {}),
      positionDropdownAboveBottomBar: glass.positionDropdownAboveBottomBar || (() => {})
    };
  }

  function repositionOpenBottomPopovers(bottomBarId, positionFn) {
    document
      .querySelectorAll(`#${bottomBarId} .split-more-wrapper.is-open, #${bottomBarId} .split-item-popover-wrapper.is-open`)
      .forEach((w) => {
        const pop = w.querySelector('.split-more-dropdown, .split-item-popover');
        if (pop) positionFn(w, pop);
      });
  }

  function tryBuildSplitNav(retries = 25) {
    const { styleNavbarPill } = getSyncDeps();
    if (!styleNavbarPill() && retries > 0) {
      setTimeout(() => tryBuildSplitNav(retries - 1), 100);
    }
  }

  function resyncNav() {
    const { bottomBarId, syncAllNavTypography, positionDropdownAboveBottomBar } = getSyncDeps();
    tryBuildSplitNav();
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
    repositionOpenBottomPopovers(bottomBarId, positionDropdownAboveBottomBar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resyncNav, { once: true });
  } else {
    resyncNav();
  }

  window.addEventListener('load', () => {
    resyncNav();
    setTimeout(() => getSyncDeps().syncAllNavTypography(), 180);
  });

  window.addEventListener('resize', () => {
    resyncNav();
    setTimeout(() => getSyncDeps().syncAllNavTypography(), 120);
  });

  window.addEventListener('orientationchange', () => {
    resyncNav();
    setTimeout(() => {
      window.splitNavSizeSync?.();
      resyncNav();
    }, 180);
  });

  window.addEventListener('pageshow', () => {
    const { syncAllNavTypography } = getSyncDeps();
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
  });

  window.rorabinaSplitNavSync = {
    resyncNav,
    tryBuildSplitNav
  };
})();