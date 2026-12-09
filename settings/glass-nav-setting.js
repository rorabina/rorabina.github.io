// Standalone Web Setting: Split Navbar Glass Styles, Typography Sync & Popover Positioning
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';

  const style = document.createElement('style');
  style.id = 'glass-nav-setting-styles';
  style.textContent = `
    section[class*="menu"],
    header,
    nav.navbar:not(.split-nav-pill),
    nav.navbar:not(.split-nav-pill):hover,
    nav.navbar:not(.split-nav-pill).scrolled,
    nav.navbar:not(.split-nav-pill).opened {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    html.split-nav-ready section[class*="menu"] .navbar {
      display: none !important;
    }

    .glass-nav-pill {
      position: relative !important;
      overflow: visible !important;
      border-radius: 999px !important;
      background: transparent !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16) !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    .glass-nav-pill:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    .glass-nav-pill::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.025) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      z-index: -1 !important;
      pointer-events: none !important;
      transition: background-color 0.25s ease !important;
    }

    .glass-nav-pill:hover::before {
      background: rgba(255, 255, 255, 0.05) !important;
    }

    .glass-nav-pill .navbar-collapse,
    .glass-nav-pill .navbar-nav {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
    }

    #${TOP_BAR_ID} {
      position: fixed !important;
      top: 14px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
    }

    #${TOP_BAR_ID} .split-brand-group {
      display: inline-flex !important;
      align-items: center !important;
      gap: 12px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
    }

    #${TOP_BAR_ID} .split-brand-group img {
      display: block !important;
      border-radius: 0 !important;
      flex-shrink: 0 !important;
    }

    #${TOP_BAR_ID} .split-brand-text {
      font-weight: 700 !important;
    }

    #${TOP_BAR_ID} .split-brand-text,
    #${TOP_BAR_ID} .split-top-right {
      display: inline-flex !important;
      align-items: center !important;
      gap: 10px !important;
      white-space: nowrap !important;
    }

    #${BOTTOM_BAR_ID} {
      position: fixed !important;
      bottom: 14px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      width: 100% !important;
      min-width: 0 !important;
      gap: 6px !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav > a.split-nav-item,
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper {
      flex: 0 0 auto !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper > button.split-nav-item {
      width: auto !important;
    }

    .split-nav-item {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      padding: 8px 10px !important;
      border-radius: 999px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
      background: transparent !important;
      border: none !important;
      cursor: pointer !important;
      touch-action: manipulation !important;
      -webkit-tap-highlight-color: transparent !important;
    }

    .split-nav-item .split-item-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      line-height: 1 !important;
    }

    #${TOP_BAR_ID} .split-nav-item .split-item-icon,
    #${TOP_BAR_ID} .split-nav-item .split-item-icon * {
      font-size: 20px !important;
      line-height: 1 !important;
    }

    .split-update-badge {
      display: none;
      position: absolute !important;
      top: 1px !important;
      right: 1px !important;
      min-width: 14px !important;
      height: 14px !important;
      padding: 0 3px !important;
      border-radius: 999px !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 9px !important;
      font-weight: 800 !important;
      line-height: 1 !important;
      color: currentColor !important;
      background: rgba(255, 255, 255, 0.14) !important;
      border: 1px solid currentColor !important;
      pointer-events: none !important;
    }

    #split-download-toggle-btn.has-update .split-update-badge {
      display: inline-flex !important;
    }

    .split-mobirise-burger {
      display: inline-flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 5px !important;
      flex-shrink: 0 !important;
    }

    .split-mobirise-burger span {
      display: block !important;
      border-radius: 999px !important;
      background-color: currentColor !important;
      opacity: 1 !important;
      transform: translateZ(0) !important;
    }

    .glass-nav-pill .dropdown-menu,
    .glass-nav-pill .nav-item.dropdown .dropdown-menu,
    .glass-nav-pill ul ul,
    .split-more-dropdown,
    .split-download-dropdown {
      padding: 12px 16px !important;
      border-radius: 20px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      background-color: rgba(255, 255, 255, 0.04) !important;
      backdrop-filter: blur(16px) saturate(145%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
      border: 1px solid rgba(255, 255, 255, 0.24) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.20) !important;
      z-index: 1060 !important;
    }

    .split-more-wrapper,
    .split-download-wrapper {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
    }

    .split-more-dropdown {
      display: none;
      position: absolute !important;
      bottom: calc(100% + 22px) !important;
      top: auto !important;
      margin-top: 0 !important;
      right: 0 !important;
      left: auto !important;
      min-width: 190px !important;
      max-width: calc(100vw - 24px) !important;
    }

    .split-more-wrapper.is-open .split-more-dropdown {
      display: block !important;
    }

    .split-download-dropdown {
      display: none;
      position: absolute !important;
      top: calc(100% + 28px) !important;
      margin-top: 0 !important;
      right: 0 !important;
      left: auto !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: calc(100vw - 24px) !important;
      box-sizing: border-box !important;
      white-space: normal !important;
      overflow-wrap: break-word !important;
    }

    @media (min-width: 769px) {
      .split-download-dropdown {
        width: 380px !important;
        min-width: 380px !important;
      }
    }

    .split-download-dropdown.is-ready-compact {
      width: max-content !important;
      min-width: 0 !important;
      max-width: calc(100vw - 24px) !important;
    }

    .split-download-wrapper.is-open .split-download-dropdown {
      display: block !important;
    }

    .glass-nav-pill .dropdown-menu .dropdown-item,
    .glass-nav-pill .dropdown-menu a,
    .split-more-dropdown a {
      display: block !important;
      border-radius: 12px !important;
      padding: 8px 14px !important;
      text-decoration: none !important;
      background: transparent !important;
      transition: background-color 0.2s ease, color 0.2s ease !important;
    }

    .glass-nav-pill .dropdown-menu .dropdown-item:hover,
    .glass-nav-pill .dropdown-menu a:hover,
    .split-more-dropdown a:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }
  `;
  document.head.appendChild(style);

  function isBlackOrDefaultColor(color) {
    if (!color) return true;
    const normalized = color.replace(/\s+/g, '').toLowerCase();
    return normalized === 'rgb(0,0,0)' || normalized === 'rgba(0,0,0,1)' || normalized === '#000' || normalized === '#000000';
  }

  function copyTypography(source, target, fallbackSource) {
    if (!target) return;
    const primaryCs = source ? window.getComputedStyle(source) : null;
    const fallbackCs = fallbackSource ? window.getComputedStyle(fallbackSource) : null;
    const isBrandText = Boolean(target.classList?.contains('split-brand-text'));
    const props = [
      ['fontFamily', primaryCs?.fontFamily || fallbackCs?.fontFamily],
      ['fontSize', primaryCs?.fontSize || fallbackCs?.fontSize],
      ['fontWeight', isBrandText ? '700' : (primaryCs?.fontWeight || fallbackCs?.fontWeight)],
      ['fontStyle', primaryCs?.fontStyle || fallbackCs?.fontStyle],
      ['letterSpacing', primaryCs?.letterSpacing || fallbackCs?.letterSpacing],
      ['textTransform', primaryCs?.textTransform || fallbackCs?.textTransform],
      ['color', primaryCs && !isBlackOrDefaultColor(primaryCs.color) ? primaryCs.color : fallbackCs?.color || primaryCs?.color]
    ];
    props.forEach(([cssProp, val]) => {
      if (val) {
        const kebab = cssProp.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        target.style.setProperty(kebab, val, 'important');
      }
    });
  }

  function syncAllNavTypography() {
    const nav = document.querySelector('nav.navbar');
    if (!nav) return;
    const brandEl = nav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);

    if (topBar) {
      const brandGroup = topBar.querySelector('.split-brand-group');
      const brandLabel = topBar.querySelector('.split-brand-text');
      if (brandGroup) copyTypography(brandTextSource, brandGroup, sampleLink);
      if (brandLabel) {
        copyTypography(sampleLink, brandLabel, brandTextSource);
        brandLabel.style.setProperty('font-weight', '700', 'important');
      }
      topBar.querySelectorAll('.split-nav-item').forEach((itemEl) => {
        copyTypography(sampleLink, itemEl, brandTextSource);
      });
      const downloadDropdown = topBar.querySelector('#split-download-dropdown');
      if (downloadDropdown) {
        copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
      }
    }

    if (bottomBar) {
      bottomBar.querySelectorAll('.split-nav-item').forEach((linkEl) => {
        copyTypography(sampleLink, linkEl, brandTextSource);
      });
      bottomBar.querySelectorAll('.split-more-dropdown a').forEach((linkEl) => {
        copyTypography(sampleDropItem, linkEl, sampleLink);
      });
    }
  }

  function positionDropdownBelowTopBar(wrapperEl, dropdownEl) {
    const topBar = document.getElementById(TOP_BAR_ID);
    if (!topBar || !wrapperEl || !dropdownEl) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const topBarRect = topBar.getBoundingClientRect();
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const offsetPx = Math.round((topBarRect.bottom - wrapperRect.top) / zoom) + 10;
    if (offsetPx > 0) {
      dropdownEl.style.setProperty('top', `${offsetPx}px`, 'important');
    }
    dropdownEl.style.setProperty('right', '0px', 'important');
    dropdownEl.style.setProperty('left', 'auto', 'important');
    dropdownEl.style.setProperty('transform', 'none', 'important');
    dropdownEl.style.setProperty('visibility', 'visible', 'important');
  }

  function positionDropdownAboveBottomBar(wrapperEl, dropdownEl) {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!wrapperEl || !dropdownEl) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const wrapRect = wrapperEl.getBoundingClientRect();
    const bottomRect = bottomBar ? bottomBar.getBoundingClientRect() : wrapRect;
    const offsetPx = Math.max(10, Math.round((wrapRect.bottom - bottomRect.top) / zoom) + 10);
    dropdownEl.style.setProperty('bottom', `${offsetPx}px`, 'important');
    dropdownEl.style.setProperty('top', 'auto', 'important');
    dropdownEl.style.setProperty('right', '0px', 'important');
    dropdownEl.style.setProperty('left', 'auto', 'important');
    dropdownEl.style.setProperty('transform', 'none', 'important');
    dropdownEl.style.setProperty('visibility', 'visible', 'important');
  }

  window.rorabinaGlassNav = {
    topBarId: TOP_BAR_ID,
    bottomBarId: BOTTOM_BAR_ID,
    copyTypography,
    syncAllNavTypography,
    positionDropdownBelowTopBar,
    positionDropdownAboveBottomBar
  };

  window.positionSplitDownloadDropdown = function positionSplitDownloadDropdown() {
    const wrapper = document.getElementById('split-download-wrapper');
    const dropdown = document.getElementById('split-download-dropdown');
    if (wrapper && dropdown && wrapper.classList.contains('is-open')) {
      positionDropdownBelowTopBar(wrapper, dropdown);
    }
  };
})();
