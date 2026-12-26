// Standalone Web Setting: Split Navbar Edge-Attached Glass Styles & Popover Positioning
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const SHORT_HEIGHT_MAX = 520;
  const POPOVER_GAP_PX = 12;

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
      border-radius: 0 !important;
      background: transparent !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: none !important;
    }

    .glass-nav-pill::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 0 !important;
      background: rgba(237, 239, 235, 0.72) !important;
      backdrop-filter: blur(20px) saturate(165%) !important;
      -webkit-backdrop-filter: blur(20px) saturate(165%) !important;
      z-index: -1 !important;
      pointer-events: none !important;
    }

    html.rorabina-dark-active .glass-nav-pill::before {
      background: rgba(15, 23, 42, 0.68) !important;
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
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      transform: none !important;
      margin: 0 !important;
      border-radius: 0 !important;
      border: none !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
      padding-top: env(safe-area-inset-top, 0px) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
    }

    html.rorabina-dark-active #${TOP_BAR_ID} {
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34) !important;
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

    #${BOTTOM_BAR_ID} {
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      width: 100% !important;
      min-width: 100% !important;
      max-width: 100% !important;
      transform: none !important;
      margin: 0 !important;
      border-radius: 0 !important;
      border: none !important;
      box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.12) !important;
      padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    html.rorabina-dark-active #${BOTTOM_BAR_ID} {
      box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.34) !important;
    }

    #${TOP_BAR_ID},
    #${BOTTOM_BAR_ID} {
      color: var(--rorabina-nav-ink, #232323) !important;
    }

    html.rorabina-dark-active #${TOP_BAR_ID},
    html.rorabina-dark-active #${BOTTOM_BAR_ID} {
      color: var(--rorabina-nav-ink, #edefeb) !important;
    }

    #${TOP_BAR_ID} :is(.split-brand-group, .split-brand-text, .split-nav-item, .split-item-icon, .split-item-text, .split-caret-arrow, svg, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"]),
    #${BOTTOM_BAR_ID} :is(.split-nav-item, .split-item-icon, .split-item-text, .split-caret-arrow, svg, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"]) {
      color: currentColor !important;
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
    }

    #${TOP_BAR_ID} svg,
    #${BOTTOM_BAR_ID} svg {
      fill: currentColor !important;
      stroke: currentColor !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-evenly !important;
      width: 100% !important;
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
      gap: 7px !important;
      padding: 6px 10px !important;
      border-radius: 8px !important;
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

    /* Upward-inverted Mobirise-style dropdown arrow on Insights & Specializations */
    #${BOTTOM_BAR_ID} .split-item-popover-wrapper .split-caret-arrow {
      display: none !important;
      align-items: center !important;
      justify-content: center !important;
      width: 0;
      height: 0;
      margin-left: 1px;
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
      border-top: 5px solid currentColor;
      transform: rotate(180deg) !important;
      transform-origin: center !important;
      transition: transform 0.16s ease !important;
    }

    /* Default: icons only on portrait / narrow viewports */
    #${BOTTOM_BAR_ID} .split-item-text {
      display: none !important;
    }

    /* Show labels & upward dropdown arrows when text labels are visible */
    @media (min-width: 769px), (orientation: landscape) and (min-width: 641px) {
      #${BOTTOM_BAR_ID} .split-item-text {
        display: inline-flex !important;
        align-items: center !important;
        line-height: 1 !important;
      }

      #${BOTTOM_BAR_ID} .split-item-popover-wrapper .split-caret-arrow {
        display: inline-flex !important;
      }
    }

    @media (orientation: portrait) and (max-width: 768px) {
      #${BOTTOM_BAR_ID} .split-item-text {
        display: none !important;
      }

      #${BOTTOM_BAR_ID} .split-item-popover-wrapper .split-caret-arrow {
        display: none !important;
      }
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

    /* Embla carousel arrows match the nav-bar glass theme and popover borders */
    .embla__button,
    button.embla__button.embla__button--prev,
    button.embla__button.embla__button--next {
      background: rgba(237, 239, 235, 0.72) !important;
      background-color: rgba(237, 239, 235, 0.72) !important;
      color: #232323 !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      backdrop-filter: blur(20px) saturate(165%) !important;
      -webkit-backdrop-filter: blur(20px) saturate(165%) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22) !important;
      opacity: 1 !important;
    }

    html.rorabina-dark-active :is(.embla__button, button.embla__button.embla__button--prev, button.embla__button.embla__button--next) {
      background: rgba(15, 23, 42, 0.68) !important;
      background-color: rgba(15, 23, 42, 0.68) !important;
      color: #edefeb !important;
      border-color: rgba(237, 239, 235, 0.26) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42) !important;
    }

    .embla__button:is(:hover, :focus-visible) {
      background: rgba(237, 239, 235, 0.88) !important;
      background-color: rgba(237, 239, 235, 0.88) !important;
      color: #232323 !important;
    }

    html.rorabina-dark-active .embla__button:is(:hover, :focus-visible) {
      background: rgba(15, 23, 42, 0.84) !important;
      background-color: rgba(15, 23, 42, 0.84) !important;
      color: #edefeb !important;
    }

    .embla__button :is(span, [class*="mobi"], [class*="mbr-iconfont"], svg) {
      color: currentColor !important;
      fill: currentColor !important;
      stroke: currentColor !important;
    }

    /* Glass popovers: translucent tint + shadow + blur */
    .glass-nav-pill .dropdown-menu,
    .split-more-dropdown,
    .split-item-popover,
    .split-download-dropdown,
    .rorabina-glass-popover {
      padding: 12px 16px !important;
      border-radius: 8px !important;
      background: rgba(237, 239, 235, 0.72) !important;
      background-color: rgba(237, 239, 235, 0.72) !important;
      color: #232323 !important;
      backdrop-filter: blur(20px) saturate(165%) !important;
      -webkit-backdrop-filter: blur(20px) saturate(165%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22) !important;
      font-family: var(--rorabina-nav-font, inherit) !important;
      max-height: calc(100dvh - 150px) !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      overscroll-behavior: contain !important;
      z-index: 1060 !important;
    }

    html.rorabina-dark-active :is(.glass-nav-pill .dropdown-menu, .split-more-dropdown, .split-item-popover, .split-download-dropdown, .rorabina-glass-popover) {
      background: rgba(15, 23, 42, 0.68) !important;
      background-color: rgba(15, 23, 42, 0.68) !important;
      color: #edefeb !important;
      border-color: rgba(237, 239, 235, 0.26) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42) !important;
    }

    :is(.glass-nav-pill .dropdown-menu, .split-more-dropdown, .split-item-popover, .split-download-dropdown, .rorabina-glass-popover)
      :is(button, select, [role="button"], [role="option"], .rorabina-dm-option, .split-dl-no, .split-dl-yes) {
      border-radius: 8px !important;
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
      bottom: calc(100% + ${POPOVER_GAP_PX}px) !important;
      top: auto !important;
      right: 0 !important;
      left: auto !important;
      transform: none !important;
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
      top: calc(100% + ${POPOVER_GAP_PX}px) !important;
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
      border-radius: 8px !important;
      padding: 8px 14px !important;
      text-decoration: none !important;
      background: transparent !important;
    }

    .glass-nav-pill .dropdown-menu a:hover,
    .split-more-dropdown a:hover,
    .split-item-popover a:hover {
      background: rgba(255, 255, 255, 0.14) !important;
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

  function shouldShowBottomLabels() {
    const vw = document.documentElement.clientWidth || window.innerWidth || 0;
    const isLandscape = window.matchMedia
      ? window.matchMedia('(orientation: landscape)').matches
      : (window.innerWidth || 0) > (window.innerHeight || 0);
    return vw >= 769 || (isLandscape && vw >= 641);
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

  function enforceShortBottomBar(bottomBar) {
    if (!bottomBar) return true;
    const showLabels = shouldShowBottomLabels();
    bottomBar.classList.toggle('is-icon-only', !showLabels);
    bottomBar.style.setProperty('width', '100%', 'important');
    bottomBar.style.setProperty('max-width', '100%', 'important');
    bottomBar.style.setProperty('left', '0', 'important');
    bottomBar.style.setProperty('right', '0', 'important');
    bottomBar.style.setProperty('bottom', '0', 'important');
    bottomBar.style.setProperty('transform', 'none', 'important');
    bottomBar.style.setProperty('min-width', '100%', 'important');

    const row = bottomBar.querySelector('.split-bottom-nav');
    if (row) {
      row.style.setProperty('width', '100%', 'important');
      row.style.setProperty('justify-content', 'space-evenly', 'important');
      row.style.setProperty('gap', '18px', 'important');
    }

    bottomBar.querySelectorAll('.split-item-text').forEach((el) => {
      if (showLabels) {
        el.style.removeProperty('display');
      } else {
        el.style.setProperty('display', 'none', 'important');
      }
    });

    bottomBar.querySelectorAll('.split-item-popover-wrapper .split-caret-arrow').forEach((el) => {
      if (showLabels) {
        el.style.removeProperty('display');
      } else {
        el.style.setProperty('display', 'none', 'important');
      }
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
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const maxHeightPx = isShortViewport()
      ? Math.max(150, Math.round(vh - 110))
      : Math.max(180, Math.round(vh - 150));

    dropdownEl.style.setProperty('max-height', `${maxHeightPx}px`, 'important');
    dropdownEl.style.setProperty('overflow-y', 'auto', 'important');
    dropdownEl.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
    dropdownEl.style.removeProperty('position');
    dropdownEl.style.removeProperty('width');
    dropdownEl.style.removeProperty('min-width');
    dropdownEl.style.removeProperty('left');
    dropdownEl.style.removeProperty('right');
    dropdownEl.style.removeProperty('transform');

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
    const topOffsetPx = Math.max(
      POPOVER_GAP_PX,
      Math.round((topBar.getBoundingClientRect().bottom - wrapperEl.getBoundingClientRect().top) / zoom) +
        POPOVER_GAP_PX
    );
    setPopoverPlacement(dropdownEl, { top: topOffsetPx });
  }

  function positionDropdownAboveBottomBar(wrapperEl, dropdownEl) {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!wrapperEl || !dropdownEl) return;

    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const bottomOffsetPx = bottomBar
      ? Math.max(
          POPOVER_GAP_PX,
          Math.round((wrapperEl.getBoundingClientRect().bottom - bottomBar.getBoundingClientRect().top) / zoom) +
            POPOVER_GAP_PX
        )
      : POPOVER_GAP_PX;

    setPopoverPlacement(dropdownEl, { bottom: bottomOffsetPx });

    const vw = document.documentElement.clientWidth || window.innerWidth || 360;
    const margin = 12;
    const trigger = wrapperEl.querySelector('button, a') || wrapperEl;
    const triggerRect = trigger.getBoundingClientRect();
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const popRect = dropdownEl.getBoundingClientRect();
    const popWidth = Math.min(popRect.width, Math.max(0, vw - margin * 2));

    // Prefer centering on the trigger icon/button whenever there is enough room
    const triggerCenter = triggerRect.left + triggerRect.width / 2;
    let desiredLeft = triggerCenter - popWidth / 2;

    const fitsCentered = desiredLeft >= margin && desiredLeft + popWidth <= vw - margin;

    if (!fitsCentered) {
      // Fallback for narrow / portrait displays: align to the edge of the last item to prevent clipping
      const bottomItems = bottomBar ? Array.from(bottomBar.querySelectorAll('.split-bottom-nav > *')) : [];
      const firstItemRect = bottomItems[0]?.getBoundingClientRect();
      const lastItemRect = bottomItems[bottomItems.length - 1]?.getBoundingClientRect();

      if (triggerCenter <= vw / 2) {
        desiredLeft = firstItemRect ? Math.max(margin, firstItemRect.left) : margin;
      } else {
        const rightAnchor = lastItemRect ? Math.min(vw - margin, lastItemRect.right) : vw - margin;
        desiredLeft = rightAnchor - popWidth;
      }

      if (desiredLeft < margin) desiredLeft = margin;
      if (desiredLeft + popWidth > vw - margin) desiredLeft = vw - margin - popWidth;
    }

    const offsetLeftPx = Math.round((desiredLeft - wrapperRect.left) / zoom);
    dropdownEl.style.setProperty('left', `${offsetLeftPx}px`, 'important');
    dropdownEl.style.setProperty('right', 'auto', 'important');
    dropdownEl.style.setProperty('transform', 'none', 'important');
  }

  window.rorabinaGlassNav = Object.assign(window.rorabinaGlassNav || {}, {
    topBarId: TOP_BAR_ID,
    bottomBarId: BOTTOM_BAR_ID,
    isShortViewport,
    closeAppearancePopovers,
    isAppearancePopoverVisible,
    enforceShortBottomBar,
    closeAllPopovers,
    positionDropdownBelowTopBar,
    positionDropdownAboveBottomBar
  });

  window.positionSplitDownloadDropdown = function positionSplitDownloadDropdown() {
    const wrapper = document.getElementById('split-download-wrapper');
    const dropdown = document.getElementById('split-download-dropdown');
    if (wrapper && dropdown && wrapper.classList.contains('is-open')) {
      positionDropdownBelowTopBar(wrapper, dropdown);
    }
  };

  const guardObserver = new MutationObserver(() => {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!bottomBar) return;
    enforceShortBottomBar(bottomBar);
  });

  function startGuardObserver() {
    if (document.body) {
      enforceShortBottomBar(document.getElementById(BOTTOM_BAR_ID));
      guardObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGuardObserver, { once: true });
  } else {
    startGuardObserver();
  }
  window.addEventListener('load', startGuardObserver, { once: true });
  window.addEventListener('resize', () => {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (bottomBar) enforceShortBottomBar(bottomBar);
  });
})();