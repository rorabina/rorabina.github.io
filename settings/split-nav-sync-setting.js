// Standalone Web Setting: Split Navbar Lifecycle & Viewport Resync
(function applySplitNavSyncSetting() {
  const BACKDROP_ID = 'rorabina-popover-dim-backdrop';
  const STYLE_ID = 'rorabina-popover-dim-backdrop-style';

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

  function ensureBackdropStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${BACKDROP_ID} {
        position: fixed;
        inset: 0;
        z-index: 1015;
        display: none;
        background: rgba(0, 0, 0, 0.35);
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        cursor: pointer;
      }

      #${BACKDROP_ID}.is-open {
        display: block;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureBackdropElement() {
    if (!document.body) return null;
    ensureBackdropStyle();
    let el = document.getElementById(BACKDROP_ID);
    if (el) return el;

    el = document.createElement('div');
    el.id = BACKDROP_ID;
    el.setAttribute('aria-hidden', 'true');
    el.addEventListener('click', () => {
      closeAllNavPopovers();
    });
    document.body.appendChild(el);
    return el;
  }

  function isElementVisible(el) {
    if (!el) return false;
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function hasAnyOpenPopup() {
    const { bottomBarId } = getSyncDeps();
    const iosModalOpen = Boolean(document.getElementById('rorabina-ios-install-modal')?.classList.contains('is-open'));
    if (iosModalOpen) return false;

    const pwaPopupOpen = Boolean(document.getElementById('rorabina-install-popup'));
    if (pwaPopupOpen) return true;

    const downloadOpen = Boolean(document.getElementById('split-download-wrapper')?.classList.contains('is-open'));
    if (downloadOpen) return true;

    const bottomOpen = Boolean(
      document.querySelector(
        `#${bottomBarId} .split-more-wrapper.is-open, #${bottomBarId} .split-item-popover-wrapper.is-open`
      )
    );
    if (bottomOpen) return true;

    const glass = window.rorabinaGlassNav || {};
    if (typeof glass.isAppearancePopoverVisible === 'function' && glass.isAppearancePopoverVisible()) {
      return true;
    }

    const darkDropdown = document.getElementById('split-dark-mode-dropdown');
    if (isElementVisible(darkDropdown)) return true;

    return Array.from(document.querySelectorAll('.rorabina-glass-popover')).some((pop) => {
      if (pop.closest('#rorabina-ios-install-modal, #rorabina-install-popup, #rorabina-wip-overlay')) {
        return false;
      }
      return isElementVisible(pop);
    });
  }

  function closeAllNavPopovers() {
    const { bottomBarId } = getSyncDeps();
    document.getElementById('split-download-wrapper')?.classList.remove('is-open');
    document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');

    document
      .querySelectorAll(`#${bottomBarId} .split-more-wrapper.is-open, #${bottomBarId} .split-item-popover-wrapper.is-open`)
      .forEach((w) => {
        w.classList.remove('is-open');
        w.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
      });

    window.rorabinaGlassNav?.closeAppearancePopovers?.();
    document.getElementById('split-dark-mode-btn')?.setAttribute('aria-expanded', 'false');
    syncPopoverBackdrop();
  }

  function syncPopoverBackdrop() {
    const backdrop = ensureBackdropElement();
    if (!backdrop) return;
    backdrop.classList.toggle('is-open', hasAnyOpenPopup());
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
    syncPopoverBackdrop();
  }

  function observePopoverStates() {
    if (document.documentElement.dataset.rorabinaPopoverBackdropBound) return;
    document.documentElement.dataset.rorabinaPopoverBackdropBound = 'true';

    const observer = new MutationObserver(() => {
      syncPopoverBackdrop();
    });
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-expanded']
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hasAnyOpenPopup()) {
        closeAllNavPopovers();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        observePopoverStates();
        resyncNav();
      },
      { once: true }
    );
  } else {
    observePopoverStates();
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
    syncPopoverBackdrop();
  });

  window.rorabinaSplitNavSync = {
    resyncNav,
    tryBuildSplitNav,
    syncPopoverBackdrop,
    closeAllNavPopovers
  };
})();