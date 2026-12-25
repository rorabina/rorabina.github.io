// Standalone Web Setting: Split Navbar Width, Equal Vertical Thickness, Logo & Icon Sizing
(function applySplitNavSizeSetting() {
  if (document.getElementById('split-nav-size-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';

  const sizeStyle = document.createElement('style');
  sizeStyle.id = 'split-nav-size-styles';
  sizeStyle.textContent = `
    #${TOP_BAR_ID},
    #${BOTTOM_BAR_ID}{
      width:100% !important;min-width:100% !important;max-width:100% !important;
      height:54px !important;min-height:54px !important;
      padding:6px 22px !important;box-sizing:border-box !important;
    }
    #${TOP_BAR_ID} .split-brand-group,#${TOP_BAR_ID} .split-top-right,#${TOP_BAR_ID} .split-top-right-cluster{
      flex-shrink:0 !important;
    }
    #${TOP_BAR_ID} .split-brand-group img{
      height:28px !important;max-height:28px !important;width:auto !important;max-width:none !important;margin:0 !important;
    }
    #${TOP_BAR_ID} .split-brand-text{font-weight:700 !important;}

    #${BOTTOM_BAR_ID} .split-bottom-nav{
      display:flex !important;flex-direction:row !important;align-items:center !important;
      justify-content:space-evenly !important;width:100% !important;min-width:0 !important;
      padding-left:4px !important;padding-right:4px !important;gap:16px !important;
      box-sizing:border-box !important;
    }
    #${BOTTOM_BAR_ID} .split-bottom-nav > a.split-nav-item,
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper,
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-item-popover-wrapper{
      flex:0 0 auto !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;
    }
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper > button.split-nav-item{width:auto !important;}
    #${BOTTOM_BAR_ID} .split-item-text{display:none !important;}
    #${TOP_BAR_ID} .split-nav-item,
    #${BOTTOM_BAR_ID} .split-nav-item{
      padding:6px 10px !important;gap:6px !important;line-height:1 !important;
    }
    #${BOTTOM_BAR_ID} .split-nav-item .split-item-icon,#${BOTTOM_BAR_ID} .split-nav-item .split-item-icon *{
      font-size:18px !important;width:18px !important;height:18px !important;
    }
    .split-mobirise-burger{width:18px !important;height:16px !important;gap:3.5px !important;}
    .split-mobirise-burger span{width:16px !important;height:2px !important;}

    @media (min-width: 769px), (orientation: landscape) and (min-width: 641px) {
      #${BOTTOM_BAR_ID} .split-item-text{
        display:inline-flex !important;align-items:center !important;line-height:1 !important;
      }
    }

    @media (orientation: landscape){
      #${TOP_BAR_ID},
      #${BOTTOM_BAR_ID}{
        height:52px !important;min-height:52px !important;padding:6px 20px !important;
      }
      #${TOP_BAR_ID} .split-brand-group img{
        height:26px !important;max-height:26px !important;width:auto !important;margin:0 !important;
      }
    }

    /* Android / mobile portrait: preserve full bar thickness while matching top & bottom heights */
    @media (orientation: portrait) and (max-width: 768px){
      #${TOP_BAR_ID},
      #${BOTTOM_BAR_ID}{
        height:62px !important;min-height:62px !important;padding:10px 14px !important;
      }
      #${TOP_BAR_ID} .split-brand-group img{
        height:30px !important;max-height:30px !important;width:auto !important;margin:0 !important;
      }
      #${BOTTOM_BAR_ID} .split-bottom-nav{gap:12px !important;}
      #${BOTTOM_BAR_ID} .split-item-text{display:none !important;}
    }
  `;
  (document.head || document.documentElement).appendChild(sizeStyle);

  function shouldShowBottomLabels() {
    const vw = document.documentElement.clientWidth || window.innerWidth || 0;
    const isLandscape = window.matchMedia
      ? window.matchMedia('(orientation: landscape)').matches
      : (window.innerWidth || 0) > (window.innerHeight || 0);
    return vw >= 769 || (isLandscape && vw >= 641);
  }

  function syncBottomBarLabels(bottomBar) {
    if (!bottomBar) return true;
    const showLabels = shouldShowBottomLabels();
    bottomBar.classList.toggle('is-icon-only', !showLabels);
    bottomBar.querySelectorAll('.split-item-text').forEach((el) => {
      if (showLabels) {
        el.style.removeProperty('display');
      } else {
        el.style.setProperty('display', 'none', 'important');
      }
    });
    return true;
  }

  function syncDesktopBarWidths() {
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!topBar && !bottomBar) return;
    syncBottomBarLabels(bottomBar);

    if (topBar) {
      topBar.style.setProperty('width', '100%', 'important');
      topBar.style.setProperty('max-width', '100%', 'important');
      topBar.style.setProperty('left', '0', 'important');
      topBar.style.setProperty('right', '0', 'important');
      topBar.style.setProperty('transform', 'none', 'important');
    }

    if (bottomBar) {
      bottomBar.style.setProperty('width', '100%', 'important');
      bottomBar.style.setProperty('max-width', '100%', 'important');
      bottomBar.style.setProperty('left', '0', 'important');
      bottomBar.style.setProperty('right', '0', 'important');
      bottomBar.style.setProperty('transform', 'none', 'important');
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