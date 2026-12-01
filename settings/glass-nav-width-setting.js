// Standalone Web Setting: Desktop Split Glass Navbar Width Sync
(function applyGlassNavWidthSetting() {
  const TOP_PILL_ID = 'glass-top-nav-pill';
  const BOTTOM_PILL_ID = 'glass-bottom-nav-pill';
  const MOBILE_BREAKPOINT = 991.98;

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
    const topPill = document.getElementById(TOP_PILL_ID);
    const bottomPill = document.getElementById(BOTTOM_PILL_ID);
    if (!topPill && !bottomPill) return;

    const pillWidth = resolveDesktopBarWidth(nav);
    if (topPill) topPill.style.setProperty('width', pillWidth, 'important');
    if (bottomPill) bottomPill.style.setProperty('width', pillWidth, 'important');
  }

  window.glassNavWidthSync = syncDesktopBarWidths;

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