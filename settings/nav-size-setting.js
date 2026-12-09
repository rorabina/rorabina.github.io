// Standalone Web Setting: Split Navbar Width, Vertical Thickness, Logo & Icon Sizing
(function applySplitNavSizeSetting() {
  if (document.getElementById('split-nav-size-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const MOBILE_BREAKPOINT = 991.98;

  const sizeStyle = document.createElement('style');
  sizeStyle.id = 'split-nav-size-styles';
  sizeStyle.textContent = `
    /* Desktop / Windows / Large Tablet (>= 992px) Vertical Thickness & Inner Sizing */
    #${TOP_BAR_ID} {
      width: min(1280px, calc(100% - 48px)) !important;
      min-height: 78px !important;
      padding: 14px 28px !important;
      max-width: calc(100% - 48px) !important;
      box-sizing: border-box !important;
    }

    #${TOP_BAR_ID} .split-brand-group,
    #${TOP_BAR_ID} .split-top-right,
    #${TOP_BAR_ID} .split-top-right-cluster {
      flex-shrink: 0 !important;
    }

    #${TOP_BAR_ID} .split-brand-group img {
      height: 46px !important;
      width: auto !important;
      max-width: none !important;
    }

    #${BOTTOM_BAR_ID} {
      width: min(1280px, calc(100% - 48px)) !important;
      min-height: 78px !important;
      padding: 14px 28px !important;
      max-width: calc(100% - 48px) !important;
      box-sizing: border-box !important;
    }

    #${BOTTOM_BAR_ID} .split-nav-item .split-item-text {
      display: inline !important;
    }

    #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon,
    #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon * {
      font-size: 20px !important;
    }

    .split-mobirise-burger {
      width: 26px !important;
      height: 24px !important;
    }

    .split-mobirise-burger span {
      width: 22px !important;
      height: 2.5px !important;
    }

    /* Android / Narrow Screens Sizing (including mobile landscape under 0.8 zoom) */
    @media (max-width: ${MOBILE_BREAKPOINT}px), (orientation: landscape) and (max-height: 560px) {
      #${TOP_BAR_ID},
      #${BOTTOM_BAR_ID} {
        width: calc(100% - 24px) !important;
        max-width: none !important;
        min-height: 66px !important;
        padding: 10px 14px !important;
      }

      #${TOP_BAR_ID} .split-brand-group img {
        height: 40px !important;
        width: auto !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
      }

      #${BOTTOM_BAR_ID} .split-bottom-nav {
        gap: 2px !important;
      }

      #${BOTTOM_BAR_ID} .split-nav-item {
        padding: 6px 4px !important;
      }

      #${BOTTOM_BAR_ID} .split-item-text {
        display: none !important;
      }

      #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon,
      #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon * {
        font-size: 19px !important;
        width: 19px !important;
        height: 19px !important;
      }

      #${BOTTOM_BAR_ID} .split-mobirise-burger {
        width: 20px !important;
        height: 18px !important;
        gap: 4px !important;
      }

      #${BOTTOM_BAR_ID} .split-mobirise-burger span {
        width: 18px !important;
        height: 2px !important;
      }
    }
  `;
  document.head.appendChild(sizeStyle);

  function isMobileOrHandheldLandscape() {
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const unzoomedWidth = window.innerWidth * zoom;
    const unzoomedHeight = window.innerHeight * zoom;
    if (unzoomedWidth <= MOBILE_BREAKPOINT) return true;
    if (unzoomedWidth > unzoomedHeight && unzoomedHeight <= 560) return true;
    return false;
  }

  function resolveDesktopBarWidth(nav) {
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const maxAllowedWidth = Math.max(320, viewportWidth - 48);
    const refContainer =
      document.querySelector('#features036-fq .container') ||
      document.querySelector('section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .container');
    if (refContainer) {
      const rect = refContainer.getBoundingClientRect();
      if (rect.width >= 480) {
        const clampedWidth = Math.min(rect.width, maxAllowedWidth);
        return `${Math.round(clampedWidth / zoom)}px`;
      }
    }
    const navContainer = nav ? nav.querySelector(':scope > .container, :scope > .container-fluid') : null;
    const navRect = navContainer ? navContainer.getBoundingClientRect() : null;
    const candidateWidth = navRect && navRect.width >= 480 ? navRect.width : Math.min(1280, maxAllowedWidth);
    return `${Math.round(Math.min(candidateWidth, maxAllowedWidth) / zoom)}px`;
  }

  function syncDesktopBarWidths() {
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!topBar && !bottomBar) return;
    if (isMobileOrHandheldLandscape()) {
      if (topBar) topBar.style.removeProperty('width');
      if (bottomBar) bottomBar.style.removeProperty('width');
      return;
    }
    const nav = document.querySelector('nav.navbar');
    const barWidth = resolveDesktopBarWidth(nav);
    if (topBar) topBar.style.setProperty('width', barWidth, 'important');
    if (bottomBar) bottomBar.style.setProperty('width', barWidth, 'important');
  }

  window.splitNavSizeSync = syncDesktopBarWidths;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncDesktopBarWidths);
  } else {
    syncDesktopBarWidths();
  }
  window.addEventListener('load', () => {
    syncDesktopBarWidths();
    setTimeout(syncDesktopBarWidths, 200);
  });
  window.addEventListener('resize', syncDesktopBarWidths);
  window.addEventListener('orientationchange', () => setTimeout(syncDesktopBarWidths, 150));
})();
