// Standalone Web Setting: Split Navbar Width, Vertical Thickness, Logo & Icon Sizing
(function applySplitNavSizeSetting() {
  if (document.getElementById('split-nav-size-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const MOBILE_BREAKPOINT = 991.98;

  const sizeStyle = document.createElement('style');
  sizeStyle.id = 'split-nav-size-styles';
  sizeStyle.textContent = `
    /* Desktop / Windows Vertical Thickness & Inner Sizing */
    #${TOP_BAR_ID} {
      min-height: 78px !important;
      padding: 14px 28px !important;
    }

    #${TOP_BAR_ID} .split-brand-group img {
      height: 46px !important;
      width: auto !important;
      max-width: none !important;
    }

    #${BOTTOM_BAR_ID} {
      min-height: 78px !important;
      padding: 14px 28px !important;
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

    /* Android / Narrow Screens Sizing */
    @media (max-width: ${MOBILE_BREAKPOINT}px) {
      #${TOP_BAR_ID},
      #${BOTTOM_BAR_ID} {
        width: calc(100% - 24px) !important;
        max-width: none !important;
        min-height: 66px !important;
        padding: 10px 18px !important;
      }

      #${TOP_BAR_ID} .split-brand-group img {
        height: 40px !important;
        width: auto !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
      }

      #${BOTTOM_BAR_ID} .split-item-text {
        display: none !important;
      }

      #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon,
      #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon * {
        font-size: 24px !important;
        width: 24px !important;
        height: 24px !important;
      }
    }
  `;
  document.head.appendChild(sizeStyle);

  function resolveDesktopBarWidth(nav) {
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const maxAllowedWidth = window.innerWidth - 24;

    const contentBlocks = Array.from(
      document.querySelectorAll(
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .item-wrapper, ' +
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .card-wrapper, ' +
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .card-box, ' +
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .content-wrap, ' +
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .row'
      )
    ).filter((el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return (
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        rect.width >= 300 &&
        rect.height > 40 &&
        rect.width <= maxAllowedWidth
      );
    });

    if (contentBlocks.length > 0) {
      let minLeft = Infinity;
      let maxRight = -Infinity;
      contentBlocks.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.left >= 0 && rect.left < minLeft) minLeft = rect.left;
        if (rect.right <= window.innerWidth && rect.right > maxRight) maxRight = rect.right;
      });
      if (minLeft < Infinity && maxRight > minLeft) {
        const span = Math.min(maxRight - minLeft, maxAllowedWidth);
        return `${Math.round(span / zoom)}px`;
      }
    }

    const containers = Array.from(
      document.querySelectorAll(
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .container, ' +
        'section:not([class*="menu"]):not([class*="footer"]):not(.display-7) .container-fluid, ' +
        'section.mbr-fullscreen:not([class*="menu"]):not([class*="footer"]):not(.display-7)'
      )
    ).filter((el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return (
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        rect.width >= 480 &&
        rect.height > 40
      );
    });

    if (containers.length > 0) {
      let targetWidth = 0;
      containers.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const effectiveWidth = Math.min(rect.width, maxAllowedWidth);
        if (effectiveWidth > targetWidth) {
          targetWidth = Math.round(effectiveWidth);
        }
      });
      if (targetWidth > 0) {
        return `${Math.round(targetWidth / zoom)}px`;
      }
    }

    const navContainer = nav ? nav.querySelector(':scope > .container, :scope > .container-fluid') : null;
    const navRect = navContainer ? navContainer.getBoundingClientRect() : null;
    return navRect && navRect.width > 0
      ? `${Math.round(Math.min(navRect.width, maxAllowedWidth) / zoom)}px`
      : '100%';
  }

  function syncDesktopBarWidths() {
    if (window.innerWidth <= MOBILE_BREAKPOINT) return;
    const nav = document.querySelector('nav.navbar');
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!topBar && !bottomBar) return;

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
})();