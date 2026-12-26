// Standalone Web Setting: Split Navbar Viewport Guard & Popover Helpers
(function applyGlassNavGuardSetting() {
  const ns = window.rorabinaGlassNav || {};
  const TOP_BAR_ID = ns.topBarId || 'split-top-nav-bar';
  const BOTTOM_BAR_ID = ns.bottomBarId || 'split-bottom-nav-bar';

  const POPOVER_SELECTORS =
    '#split-dark-mode-dropdown, .rorabina-glass-popover, [data-appearance-popover], [data-dark-mode-popover]';

  function shouldShowBottomLabels() {
    const vw = document.documentElement.clientWidth || window.innerWidth || 0;
    const isLandscape = window.matchMedia
      ? window.matchMedia('(orientation: landscape)').matches
      : (window.innerWidth || 0) > (window.innerHeight || 0);
    return vw >= 769 || (isLandscape && vw >= 641);
  }

  function closeAppearancePopovers() {
    document.querySelectorAll(POPOVER_SELECTORS).forEach((pop) => {
      pop.classList?.remove('is-open', 'open', 'show');
      pop.style?.removeProperty('display');
      pop.style?.removeProperty('visibility');
    });
    document.getElementById('split-dark-mode-wrapper')?.classList.remove('is-open');
    document.getElementById('split-dark-mode-btn')?.setAttribute('aria-expanded', 'false');
  }

  function isAppearancePopoverVisible() {
    return Array.from(document.querySelectorAll(POPOVER_SELECTORS)).some((pop) => {
      if (
        !pop ||
        pop.id === 'split-download-dropdown' ||
        pop.classList?.contains('split-more-dropdown') ||
        pop.classList?.contains('split-item-popover')
      ) {
        return false;
      }
      const rect = pop.getBoundingClientRect();
      const cs = window.getComputedStyle(pop);
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        cs.display !== 'none' &&
        cs.visibility !== 'hidden' &&
        Number(cs.opacity || '1') > 0
      );
    });
  }

  function enforceShortBottomBar(bottomBar) {
    if (!bottomBar) return true;
    const showLabels = shouldShowBottomLabels();
    bottomBar.classList.toggle('is-icon-only', !showLabels);
    Object.entries({
      width: '100%',
      'max-width': '100%',
      left: '0',
      right: '0',
      bottom: '0',
      transform: 'none',
      'min-width': '100%'
    }).forEach(([k, v]) => bottomBar.style.setProperty(k, v, 'important'));

    const row = bottomBar.querySelector('.split-bottom-nav');
    if (row) {
      row.style.setProperty('width', '100%', 'important');
      row.style.setProperty('justify-content', 'space-evenly', 'important');
      row.style.setProperty('gap', '18px', 'important');
    }

    bottomBar
      .querySelectorAll('.split-item-text, .split-item-popover-wrapper .split-caret-arrow')
      .forEach((el) => {
        if (showLabels) el.style.removeProperty('display');
        else el.style.setProperty('display', 'none', 'important');
      });

    return true;
  }

  function closeAllPopovers(exceptWrapperId = '') {
    document
      .querySelectorAll(
        `#${TOP_BAR_ID} .is-open, #${BOTTOM_BAR_ID} .is-open, #split-download-wrapper.is-open, #split-dark-mode-wrapper.is-open, #split-more-wrapper.is-open, #${BOTTOM_BAR_ID} .split-item-popover-wrapper.is-open`
      )
      .forEach((el) => {
        if (exceptWrapperId && el.id === exceptWrapperId) return;
        el.classList.remove('is-open');
        el.querySelectorAll('[aria-expanded="true"]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
      });
    if (exceptWrapperId !== 'split-download-wrapper') {
      document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
    }
    if (exceptWrapperId !== 'split-dark-mode-wrapper') closeAppearancePopovers();
  }

  window.rorabinaGlassNav = Object.assign(window.rorabinaGlassNav || {}, {
    closeAppearancePopovers,
    isAppearancePopoverVisible,
    enforceShortBottomBar,
    closeAllPopovers
  });

  let rafId = null;
  const guardObserver = new MutationObserver(() => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      enforceShortBottomBar(document.getElementById(BOTTOM_BAR_ID));
    });
  });

  function startGuardObserver() {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!document.body) return;
    enforceShortBottomBar(bottomBar);
    guardObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGuardObserver, { once: true });
  } else {
    startGuardObserver();
  }
  window.addEventListener('load', startGuardObserver, { once: true });
  window.addEventListener('resize', () => enforceShortBottomBar(document.getElementById(BOTTOM_BAR_ID)));
})();