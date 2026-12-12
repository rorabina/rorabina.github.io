// Standalone Web Setting: Split Navbar Width, Vertical Thickness, Logo & Icon Sizing
(function applySplitNavSizeSetting() {
  if (document.getElementById('split-nav-size-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';

  const sizeStyle = document.createElement('style');
  sizeStyle.id = 'split-nav-size-styles';
  sizeStyle.textContent = `
    #${TOP_BAR_ID}{
      width:min(1280px,calc(100% - 48px)) !important;min-height:78px !important;
      padding:14px 28px !important;max-width:calc(100% - 48px) !important;box-sizing:border-box !important;
    }
    #${TOP_BAR_ID} .split-brand-group,#${TOP_BAR_ID} .split-top-right,#${TOP_BAR_ID} .split-top-right-cluster{
      flex-shrink:0 !important;
    }
    #${TOP_BAR_ID} .split-brand-group img{height:38px !important;max-height:38px !important;width:auto !important;max-width:none !important;}
    #${TOP_BAR_ID} .split-brand-text{font-weight:700 !important;}

    #${BOTTOM_BAR_ID}{
      width:auto !important;min-width:0 !important;max-width:calc(100% - 24px) !important;
      min-height:66px !important;height:auto !important;padding:10px 22px !important;
      box-sizing:border-box !important;
    }
    #${BOTTOM_BAR_ID} .split-bottom-nav{
      display:flex !important;flex-direction:row !important;align-items:center !important;
      justify-content:center !important;width:auto !important;min-width:0 !important;
      padding-left:4px !important;padding-right:4px !important;gap:18px !important;
      box-sizing:border-box !important;
    }
    #${BOTTOM_BAR_ID} .split-bottom-nav > a.split-nav-item,#${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper{
      flex:0 0 auto !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;
    }
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper > button.split-nav-item{width:auto !important;}
    #${BOTTOM_BAR_ID} .split-item-text{display:none !important;}
    #${BOTTOM_BAR_ID} .split-nav-item{padding:6px 8px !important;gap:0 !important;}
    #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon,#${BOTTOM_BAR_ID} .split-nav-item .split-item-icon *{
      font-size:18px !important;width:18px !important;height:18px !important;
    }
    .split-mobirise-burger{width:18px !important;height:16px !important;gap:3.5px !important;}
    .split-mobirise-burger span{width:16px !important;height:2px !important;}

    @media (orientation: landscape){
      #${TOP_BAR_ID}{
        min-height:66px !important;height:auto !important;padding:10px 24px !important;
      }
      #${TOP_BAR_ID} .split-brand-group img{
        height:30px !important;max-height:30px !important;width:auto !important;margin:0 !important;
      }
    }

    @media (max-width:640px){
      #${TOP_BAR_ID}{
        width:calc(100% - 24px) !important;max-width:none !important;min-height:66px !important;padding:10px 14px !important;
      }
      #${TOP_BAR_ID} .split-brand-group img{height:30px !important;max-height:30px !important;width:auto !important;margin:0 !important;}
      #${BOTTOM_BAR_ID}{
        max-width:calc(100% - 24px) !important;padding:10px 16px !important;
      }
      #${BOTTOM_BAR_ID} .split-bottom-nav{gap:14px !important;}
    }
  `;
  (document.head || document.documentElement).appendChild(sizeStyle);

  function syncBottomBarLabels(bottomBar) {
    if (!bottomBar) return true;
    bottomBar.classList.add('is-icon-only');
    bottomBar.querySelectorAll('.split-item-text').forEach((el) => {
      el.style.setProperty('display', 'none', 'important');
    });
    return true;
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
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const nav = document.querySelector('nav.navbar');
    syncBottomBarLabels(bottomBar);

    if (bottomBar) {
      bottomBar.style.removeProperty('width');
    }

    if (viewportWidth <= 640) {
      if (topBar) topBar.style.removeProperty('width');
    } else {
      const barWidth = resolveDesktopBarWidth(nav);
      if (topBar) topBar.style.setProperty('width', barWidth, 'important');
    }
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