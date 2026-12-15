// Standalone Web Setting: Split Navbar Glass Styles, Typography Sync & Popover Positioning
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const TIGHT_WIDTH_MAX = 340;
  const SHORT_HEIGHT_MAX = 520;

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

    #${TOP_BAR_ID} .split-brand-group,
    #${TOP_BAR_ID} .split-brand-text,
    #${TOP_BAR_ID} .split-top-right {
      display: inline-flex !important;
      align-items: center !important;
      gap: 10px !important;
      white-space: nowrap !important;
    }

    #${TOP_BAR_ID} .split-brand-group {
      gap: 12px !important;
      text-decoration: none !important;
    }

    #${TOP_BAR_ID} .split-brand-group img {
      display: block !important;
      border-radius: 0 !important;
      flex-shrink: 0 !important;
    }

    #${TOP_BAR_ID} .split-brand-text {
      font-weight: 700 !important;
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
      width: auto !important;
      min-width: 0 !important;
      max-width: calc(100% - 24px) !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: center !important;
      width: auto !important;
      min-width: 0 !important;
      gap: 18px !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav > a.split-nav-item,
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper,
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-item-popover-wrapper {
      flex: 0 0 auto !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .split-nav-item {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 0 !important;
      padding: 6px 8px !important;
      border-radius: 999px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
      background: transparent !important;
      border: none !important;
      cursor: pointer !important;
    }

    .split-nav-item .split-item-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      line-height: 1 !important;
      vertical-align: middle !important;
    }

    #${BOTTOM_BAR_ID} .split-item-text {
      display: none !important;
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
    }

    #split-download-toggle-btn.has-update .split-update-badge {
      display: inline-flex !important;
    }

    .split-mobirise-burger {
      display: inline-flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 4px !important;
    }

    .split-mobirise-burger span {
      display: block !important;
      border-radius: 999px !important;
      background-color: currentColor !important;
      opacity: 1 !important;
    }

    .glass-nav-pill .dropdown-menu,
    .split-more-dropdown,
    .split-item-popover,
    .split-download-dropdown,
    .rorabina-glass-popover {
      padding: 12px 16px !important;
      border-radius: 20px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      background-color: rgba(255, 255, 255, 0.04) !important;
      backdrop-filter: blur(16px) saturate(145%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16) !important;
      font-family: var(--rorabina-nav-font, inherit) !important;
      max-height: calc(100dvh - 150px) !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      overscroll-behavior: contain !important;
      z-index: 1060 !important;
    }

    .split-more-wrapper,
    .split-item-popover-wrapper,
    .split-download-wrapper {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
    }

    .split-more-dropdown,
    .split-item-popover {
      display: none;
      position: absolute !important;
      bottom: calc(100% + 28px) !important;
      top: auto !important;
      left: 50% !important;
      right: auto !important;
      transform: translateX(-50%) !important;
      width: max-content !important;
      min-width: 190px !important;
      max-width: calc(100vw - 24px) !important;
    }

    .split-more-wrapper.is-open > .split-more-dropdown,
    .split-item-popover-wrapper.is-open > .split-item-popover,
    .split-item-popover-wrapper.is-open > .split-more-dropdown {
      display: block !important;
    }

    .split-download-dropdown {
      display: none;
      position: absolute !important;
      top: calc(100% + 28px) !important;
      right: 0 !important;
      left: auto !important;
      width: auto !important;
      max-width: calc(100vw - 24px) !important;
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
    }

    .split-download-wrapper.is-open > .split-download-dropdown {
      display: block !important;
    }

    .glass-nav-pill .dropdown-menu a,
    .split-more-dropdown a,
    .split-item-popover a {
      display: block !important;
      border-radius: 12px !important;
      padding: 8px 14px !important;
      text-decoration: none !important;
      background: transparent !important;
    }

    .glass-nav-pill .dropdown-menu a:hover,
    .split-more-dropdown a:hover,
    .split-item-popover a:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }

    .split-tight-more-section-title {
      font-size: 11px !important;
      font-weight: 700 !important;
      letter-spacing: 0.06em !important;
      text-transform: uppercase !important;
      opacity: 0.72 !important;
      padding: 6px 12px 4px !important;
      line-height: 1.25 !important;
    }

    .split-tight-more-divider {
      height: 1px !important;
      background: rgba(166, 169, 156, 0.35) !important;
      margin: 8px 6px !important;
    }

    .split-more-dropdown a.split-tight-more-item {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 10px !important;
      padding: 8px 12px !important;
      border-radius: 12px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
      line-height: 1.25 !important;
    }

    .split-more-dropdown a.split-tight-more-item:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }

    .split-tight-more-item .split-item-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      align-self: center !important;
      width: 18px !important;
      height: 18px !important;
      line-height: 1 !important;
      flex-shrink: 0 !important;
    }

    .split-tight-more-item .split-item-icon,
    .split-tight-more-item .split-item-icon * {
      position: static !important;
      top: auto !important;
      bottom: auto !important;
      margin: 0 !important;
      font-size: 16px !important;
      line-height: 1 !important;
      vertical-align: middle !important;
    }

    .split-tight-item-label {
      display: inline-flex !important;
      align-items: center !important;
      align-self: center !important;
      line-height: 1.25 !important;
    }

    /* Too-tight screens (<= 340px): center dialog boxes naturally (not stretched) & keep scrollable */
    @media (max-width: 340px) {
      .split-download-dropdown,
      .split-more-dropdown,
      .split-item-popover,
      .rorabina-glass-popover,
      #split-dark-mode-dropdown,
      #pwa-cache-status {
        position: fixed !important;
        left: 50% !important;
        right: auto !important;
        transform: translateX(-50%) !important;
        width: auto !important;
        min-width: 0 !important;
        max-width: calc(100vw - 24px) !important;
        max-height: calc(100dvh - 120px) !important;
        overflow-y: auto !important;
      }

      #${TOP_BAR_ID},
      #split-download-wrapper,
      #split-download-toggle-btn,
      #split-dark-mode-btn {
        display: none !important;
      }

      #${BOTTOM_BAR_ID} {
        bottom: 12px !important;
      }

      #${BOTTOM_BAR_ID} .split-bottom-nav {
        gap: 0 !important;
      }

      #${BOTTOM_BAR_ID} .split-bottom-nav > a.split-nav-item {
        display: none !important;
      }

      #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        margin: 0 auto !important;
      }
    }

    @media (max-height: 520px) {
      .split-download-dropdown,
      .split-more-dropdown,
      .split-item-popover,
      .rorabina-glass-popover,
      #split-dark-mode-dropdown,
      #pwa-cache-status {
        max-height: calc(100dvh - 110px) !important;
        overflow-y: auto !important;
      }
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  function isShortViewport() {
    const vh = document.documentElement.clientHeight || window.innerHeight;
    return vh <= SHORT_HEIGHT_MAX;
  }

  function isTightViewport() {
    const vw = document.documentElement.clientWidth || window.innerWidth;
    return vw <= TIGHT_WIDTH_MAX;
  }

  function closeAppearancePopovers() {
    document
      .querySelectorAll(
        '#split-dark-mode-dropdown, .rorabina-glass-popover, [data-appearance-popover], [data-dark-mode-popover]'
      )
      .forEach((pop) => {
        if (pop.classList) pop.classList.remove('is-open', 'open', 'show');
        if (pop.style) {
          pop.style.removeProperty('display');
          pop.style.removeProperty('visibility');
        }
      });
    document.querySelectorAll('#split-dark-mode-wrapper.is-open').forEach((w) => {
      w.classList.remove('is-open');
    });
    document.getElementById('split-dark-mode-btn')?.setAttribute('aria-expanded', 'false');
  }

  function isAppearancePopoverVisible() {
    return Array.from(
      document.querySelectorAll(
        '#split-dark-mode-dropdown, .rorabina-glass-popover, [data-appearance-popover], [data-dark-mode-popover]'
      )
    ).some((pop) => {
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

  function syncTightLayout(topBar, bottomBar) {
    const tight = isTightViewport();
    if (topBar) {
      topBar.classList.toggle('is-tight-hidden', tight);
      if (tight) {
        topBar.style.setProperty('display', 'none', 'important');
      } else {
        topBar.style.setProperty('display', 'flex', 'important');
      }
    }
    return tight;
  }

  function enforceShortBottomBar(bottomBar) {
    if (!bottomBar) return true;
    const tight = isTightViewport();
    bottomBar.classList.add('is-icon-only');
    bottomBar.classList.toggle('is-tight-more-only', tight);
    bottomBar.style.setProperty('width', 'auto', 'important');
    bottomBar.style.setProperty('min-width', '0', 'important');

    const row = bottomBar.querySelector('.split-bottom-nav');
    if (row) {
      row.style.setProperty('width', 'auto', 'important');
      row.style.setProperty('justify-content', 'center', 'important');
      row.style.setProperty('gap', tight ? '0px' : '18px', 'important');
    }

    bottomBar.querySelectorAll('.split-item-text').forEach((el) => {
      el.style.setProperty('display', 'none', 'important');
    });

    if (tight) {
      bottomBar.querySelectorAll('.split-bottom-nav > a.split-nav-item').forEach((el) => {
        el.style.setProperty('display', 'none', 'important');
      });
    } else {
      bottomBar.querySelectorAll('.split-bottom-nav > a.split-nav-item').forEach((el) => {
        el.style.removeProperty('display');
      });
    }

    return true;
  }

  function shouldHideBottomLabels() {
    return true;
  }

  function isBlackOrDefaultColor(color) {
    if (!color) return true;
    const n = color.replace(/\s+/g, '').toLowerCase();
    return n === 'rgb(0,0,0)' || n === 'rgba(0,0,0,1)' || n === '#000' || n === '#000000';
  }

  function copyTypography(source, target, fallbackSource) {
    if (!target) return;
    const p = source ? window.getComputedStyle(source) : null;
    const f = fallbackSource ? window.getComputedStyle(fallbackSource) : null;
    const isBrandText = Boolean(target.classList?.contains('split-brand-text'));
    const props = [
      ['fontFamily', p?.fontFamily || f?.fontFamily],
      ['fontSize', p?.fontSize || f?.fontSize],
      ['fontWeight', isBrandText ? '700' : (p?.fontWeight || f?.fontWeight)],
      ['fontStyle', p?.fontStyle || f?.fontStyle],
      ['letterSpacing', p?.letterSpacing || f?.letterSpacing],
      ['textTransform', p?.textTransform || f?.textTransform],
      ['color', p && !isBlackOrDefaultColor(p.color) ? p.color : f?.color || p?.color]
    ];
    props.forEach(([prop, val]) => {
      if (val) {
        target.style.setProperty(prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`), val, 'important');
      }
    });
  }

  function syncNavFontToken(sampleEl) {
    if (!sampleEl) return;
    try {
      const computed = window.getComputedStyle(sampleEl);
      if (computed?.fontFamily) {
        document.documentElement.style.setProperty('--rorabina-nav-font', computed.fontFamily);
      }
      if (computed?.fontSize) {
        document.documentElement.style.setProperty('--rorabina-nav-font-size', computed.fontSize);
      }
      if (computed?.fontWeight) {
        document.documentElement.style.setProperty('--rorabina-nav-font-weight', computed.fontWeight);
      }
      if (computed?.letterSpacing) {
        document.documentElement.style.setProperty('--rorabina-nav-letter-spacing', computed.letterSpacing);
      }
      if (computed?.color && !isBlackOrDefaultColor(computed.color)) {
        document.documentElement.style.setProperty('--rorabina-nav-ink', computed.color);
      }
    } catch (_) {}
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

    syncNavFontToken(sampleLink);
    syncTightLayout(topBar, bottomBar);

    if (topBar) {
      const brandGroup = topBar.querySelector('.split-brand-group');
      const brandLabel = topBar.querySelector('.split-brand-text');
      if (brandGroup) copyTypography(brandTextSource, brandGroup, sampleLink);
      if (brandLabel) {
        copyTypography(sampleLink, brandLabel, brandTextSource);
        brandLabel.style.setProperty('font-weight', '700', 'important');
      }
      topBar.querySelectorAll('.split-nav-item').forEach((el) => copyTypography(sampleLink, el, brandTextSource));
      const downloadDropdown = topBar.querySelector('#split-download-dropdown');
      if (downloadDropdown) copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
      const darkDropdown = topBar.querySelector('#split-dark-mode-dropdown');
      if (darkDropdown) {
        copyTypography(sampleDropItem || sampleLink, darkDropdown, sampleLink);
        darkDropdown.querySelectorAll('.rorabina-dm-option').forEach((opt) => {
          copyTypography(sampleDropItem || sampleLink, opt, sampleLink);
        });
        const dmTitle = darkDropdown.querySelector('.rorabina-dm-title');
        if (dmTitle) {
          copyTypography(sampleLink, dmTitle, sampleDropItem);
          dmTitle.style.setProperty('font-weight', '700', 'important');
        }
      }
    }

    if (bottomBar) {
      bottomBar.querySelectorAll('.split-nav-item').forEach((el) => copyTypography(sampleLink, el, brandTextSource));
      bottomBar.querySelectorAll('.split-item-icon').forEach((el) => {
        el.style.setProperty('display', 'inline-flex', 'important');
        el.style.setProperty('align-items', 'center', 'important');
        el.style.setProperty('justify-content', 'center', 'important');
        el.style.setProperty('line-height', '1', 'important');
        el.style.setProperty('vertical-align', 'middle', 'important');
      });
      enforceShortBottomBar(bottomBar);
      bottomBar
        .querySelectorAll('.split-more-dropdown a:not(.split-tight-more-item), .split-item-popover a')
        .forEach((el) => {
          copyTypography(sampleDropItem, el, sampleLink);
        });
    }
  }

  function closeAllPopovers(exceptWrapperId = '') {
    document
      .querySelectorAll(
        `#${TOP_BAR_ID} .is-open, #${BOTTOM_BAR_ID} .is-open, #split-download-wrapper.is-open, #split-dark-mode-wrapper.is-open, #split-more-wrapper.is-open, #${BOTTOM_BAR_ID} .split-item-popover-wrapper.is-open`
      )
      .forEach((el) => {
        if (exceptWrapperId && el.id === exceptWrapperId) return;
        el.classList.remove('is-open');
        el.querySelectorAll('[aria-expanded="true"]').forEach((trigger) => {
          trigger.setAttribute('aria-expanded', 'false');
        });
      });
    if (exceptWrapperId !== 'split-download-wrapper') {
      document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
    }
    if (exceptWrapperId !== 'split-dark-mode-wrapper') {
      closeAppearancePopovers();
    }
  }

  function setPopoverPlacement(dropdownEl, placement) {
    dropdownEl.style.setProperty('visibility', 'visible', 'important');
    const maxHeightPx = isShortViewport()
      ? Math.max(150, Math.round((window.innerHeight || document.documentElement.clientHeight) - 110))
      : Math.max(180, Math.round((window.innerHeight || document.documentElement.clientHeight) - 150));

    dropdownEl.style.setProperty('max-height', `${maxHeightPx}px`, 'important');
    dropdownEl.style.setProperty('overflow-y', 'auto', 'important');
    dropdownEl.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');

    if (isTightViewport()) {
      dropdownEl.style.setProperty('position', 'fixed', 'important');
      dropdownEl.style.setProperty('left', '50%', 'important');
      dropdownEl.style.setProperty('right', 'auto', 'important');
      dropdownEl.style.setProperty('transform', 'translateX(-50%)', 'important');
      dropdownEl.style.setProperty('width', 'auto', 'important');
      dropdownEl.style.setProperty('min-width', '0', 'important');
      dropdownEl.style.setProperty('max-width', 'calc(100vw - 24px)', 'important');
    } else {
      dropdownEl.style.removeProperty('position');
      dropdownEl.style.removeProperty('width');
      dropdownEl.style.removeProperty('min-width');
      dropdownEl.style.removeProperty('left');
      dropdownEl.style.removeProperty('right');
      dropdownEl.style.removeProperty('transform');
    }

    if (placement.top !== undefined) {
      dropdownEl.style.setProperty('top', `${placement.top}px`, 'important');
      dropdownEl.style.setProperty('bottom', 'auto', 'important');
    }
    if (placement.bottom !== undefined) {
      dropdownEl.style.setProperty('bottom', `${placement.bottom}px`, 'important');
      dropdownEl.style.setProperty('top', 'auto', 'important');
    }
  }

  function positionDropdownBelowTopBar(wrapperEl, dropdownEl) {
    const topBar = document.getElementById(TOP_BAR_ID);
    if (!topBar || !wrapperEl || !dropdownEl) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const offsetPx = isTightViewport()
      ? 24
      : Math.round((topBar.getBoundingClientRect().bottom - wrapperEl.getBoundingClientRect().top) / zoom) + 10;
    setPopoverPlacement(dropdownEl, offsetPx > 0 ? { top: offsetPx } : {});
  }

  function positionDropdownAboveBottomBar(wrapperEl, dropdownEl) {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!wrapperEl || !dropdownEl) return;

    if (isTightViewport()) {
      const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const bottomTop = bottomBar ? bottomBar.getBoundingClientRect().top : wrapperEl.getBoundingClientRect().top;
      const offsetPx = Math.max(16, Math.round((vh - bottomTop) / zoom) + 10);
      setPopoverPlacement(dropdownEl, { bottom: offsetPx });
      return;
    }

    // Start centered over the wrapper, then clamp horizontally inside the viewport so edges never clip
    dropdownEl.style.removeProperty('position');
    dropdownEl.style.removeProperty('top');
    dropdownEl.style.removeProperty('right');
    dropdownEl.style.setProperty('bottom', 'calc(100% + 28px)', 'important');
    dropdownEl.style.setProperty('left', '50%', 'important');
    dropdownEl.style.setProperty('transform', 'translateX(-50%)', 'important');
    dropdownEl.style.setProperty('visibility', 'visible', 'important');

    const vw = document.documentElement.clientWidth || window.innerWidth || 360;
    const margin = 12;
    const rect = dropdownEl.getBoundingClientRect();
    let shiftX = 0;
    if (rect.right > vw - margin) {
      shiftX = (vw - margin) - rect.right;
    }
    if (rect.left + shiftX < margin) {
      shiftX += margin - (rect.left + shiftX);
    }
    dropdownEl.style.setProperty(
      'transform',
      shiftX !== 0 ? `translateX(calc(-50% + ${Math.round(shiftX)}px))` : 'translateX(-50%)',
      'important'
    );
  }

  window.rorabinaGlassNav = {
    topBarId: TOP_BAR_ID,
    bottomBarId: BOTTOM_BAR_ID,
    tightWidthMax: TIGHT_WIDTH_MAX,
    isTightViewport,
    isShortViewport,
    syncTightLayout,
    closeAppearancePopovers,
    isAppearancePopoverVisible,
    shouldHideBottomLabels,
    enforceShortBottomBar,
    copyTypography,
    syncAllNavTypography,
    closeAllPopovers,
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

  const guardObserver = new MutationObserver(() => {
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    syncTightLayout(topBar, bottomBar);
    if (bottomBar) {
      bottomBar.querySelectorAll('.split-item-text').forEach((el) => {
        if (el.style.display !== 'none') {
          el.style.setProperty('display', 'none', 'important');
        }
      });
      if (!bottomBar.classList.contains('is-icon-only')) {
        bottomBar.classList.add('is-icon-only');
      }
      bottomBar.classList.toggle('is-tight-more-only', isTightViewport());
    }
  });

  function startGuardObserver() {
    const target = document.body;
    if (target) {
      guardObserver.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGuardObserver, { once: true });
  } else {
    startGuardObserver();
  }
  window.addEventListener('load', startGuardObserver, { once: true });
  window.addEventListener('resize', () => {
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    syncTightLayout(topBar, bottomBar);
    if (bottomBar) enforceShortBottomBar(bottomBar);
  });
})();