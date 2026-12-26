// Standalone Web Setting: Split Navbar Edge-Attached Glass Styles
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const POPOVER_GAP_PX = 12;

  const style = document.createElement('style');
  style.id = 'glass-nav-setting-styles';
  style.textContent = `
    section[class*="menu"], header, nav.navbar:not(.split-nav-pill),
    nav.navbar:not(.split-nav-pill):is(:hover, .scrolled, .opened) {
      background: transparent !important; box-shadow: none !important;
      border: none !important; backdrop-filter: none !important;
    }
    html.split-nav-ready section[class*="menu"] .navbar { display: none !important; }

    .glass-nav-pill {
      position: relative !important; overflow: visible !important;
      border-radius: 0 !important; background: transparent !important; border: none !important;
    }
    .glass-nav-pill::before {
      content: "" !important; position: absolute !important; inset: 0 !important;
      background: rgba(237, 239, 235, 0.72) !important;
      backdrop-filter: blur(20px) saturate(165%) !important;
      -webkit-backdrop-filter: blur(20px) saturate(165%) !important;
      z-index: -1 !important; pointer-events: none !important;
    }
    html.rorabina-dark-active .glass-nav-pill::before { background: rgba(15, 23, 42, 0.68) !important; }
    .glass-nav-pill :is(.navbar-collapse, .navbar-nav) {
      background: transparent !important; box-shadow: none !important; border: none !important;
    }

    #${TOP_BAR_ID}, #${BOTTOM_BAR_ID} {
      position: fixed !important; left: 0 !important; right: 0 !important; width: 100% !important;
      max-width: 100% !important; transform: none !important; margin: 0 !important;
      border-radius: 0 !important; border: none !important; z-index: 1030 !important;
      display: flex !important; align-items: center !important;
      color: var(--rorabina-nav-ink, #232323) !important;
    }
    #${TOP_BAR_ID} {
      top: 0 !important; justify-content: space-between !important;
      padding-top: env(safe-area-inset-top, 0px) !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
    }
    #${BOTTOM_BAR_ID} {
      bottom: 0 !important; min-width: 100% !important; justify-content: center !important;
      padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.12) !important;
    }
    html.rorabina-dark-active :is(#${TOP_BAR_ID}, #${BOTTOM_BAR_ID}) {
      color: var(--rorabina-nav-ink, #edefeb) !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34) !important;
    }

    #${TOP_BAR_ID} :is(.split-brand-group, .split-brand-text, .split-top-right) {
      display: inline-flex !important; align-items: center !important;
      gap: 10px !important; white-space: nowrap !important;
    }
    #${TOP_BAR_ID} .split-brand-group { gap: 12px !important; text-decoration: none !important; }
    #${TOP_BAR_ID} .split-brand-group img { display: block !important; border-radius: 0 !important; flex-shrink: 0 !important; }

    #${TOP_BAR_ID}, #${BOTTOM_BAR_ID} {
      & :is(.split-brand-group, .split-brand-text, .split-nav-item, .split-item-icon, .split-item-text, .split-caret-arrow, svg, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"]) {
        color: currentColor !important; -webkit-font-smoothing: antialiased;
      }
      & svg { fill: currentColor !important; stroke: currentColor !important; }
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav {
      display: flex !important; flex-direction: row !important; align-items: center !important;
      justify-content: space-evenly !important; width: 100% !important; min-width: 0 !important; gap: 18px !important;
    }
    #${BOTTOM_BAR_ID} .split-bottom-nav > :is(a.split-nav-item, .split-more-wrapper, .split-item-popover-wrapper) {
      flex: 0 0 auto !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
    }

    .split-nav-item {
      position: relative !important; display: inline-flex !important; align-items: center !important;
      justify-content: center !important; gap: 7px !important; padding: 6px 10px !important;
      border-radius: 8px !important; text-decoration: none !important; white-space: nowrap !important;
      background: transparent !important; border: none !important; cursor: pointer !important;
    }
    .split-nav-item .split-item-icon { display: inline-flex !important; align-items: center !important; line-height: 1 !important; }

    #${BOTTOM_BAR_ID} .split-item-popover-wrapper .split-caret-arrow {
      display: none !important; width: 0; height: 0; margin-left: 1px;
      border-left: 4px solid transparent; border-right: 4px solid transparent;
      border-top: 5px solid currentColor; transform: rotate(180deg) !important;
    }
    #${BOTTOM_BAR_ID} .split-item-text { display: none !important; }
    @media (min-width: 769px), (orientation: landscape) and (min-width: 641px) {
      #${BOTTOM_BAR_ID} .split-item-text { display: inline-flex !important; align-items: center !important; line-height: 1 !important; }
      #${BOTTOM_BAR_ID} .split-item-popover-wrapper .split-caret-arrow { display: inline-flex !important; }
    }

    #${TOP_BAR_ID} .split-nav-item :is(.split-item-icon, .split-item-icon *) { font-size: 20px !important; line-height: 1 !important; }
    .split-update-badge {
      display: none; position: absolute !important; top: 1px !important; right: 1px !important;
      min-width: 14px !important; height: 14px !important; padding: 0 3px !important;
      border-radius: 999px !important; align-items: center !important; justify-content: center !important;
      font-size: 9px !important; font-weight: 800 !important; color: currentColor !important;
      background: rgba(255, 255, 255, 0.14) !important; border: 1px solid currentColor !important;
    }
    #split-download-toggle-btn.has-update .split-update-badge { display: inline-flex !important; }

    .split-mobirise-burger { display: inline-flex !important; flex-direction: column !important; align-items: center !important; gap: 4px !important; }
    .split-mobirise-burger span { display: block !important; border-radius: 999px !important; background-color: currentColor !important; }

    .embla__button, button.embla__button.embla__button--prev, button.embla__button.embla__button--next {
      background: rgba(237, 239, 235, 0.72) !important; color: #232323 !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      backdrop-filter: blur(20px) saturate(165%) !important; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22) !important; opacity: 1 !important;
    }
    html.rorabina-dark-active :is(.embla__button, button.embla__button.embla__button--prev, button.embla__button.embla__button--next) {
      background: rgba(15, 23, 42, 0.68) !important; color: #edefeb !important;
      border-color: rgba(237, 239, 235, 0.26) !important; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42) !important;
    }

    :is(.glass-nav-pill .dropdown-menu, .split-more-dropdown, .split-item-popover, .split-download-dropdown, .rorabina-glass-popover) {
      padding: 12px 16px !important; border-radius: 8px !important;
      background: rgba(237, 239, 235, 0.72) !important; color: #232323 !important;
      backdrop-filter: blur(20px) saturate(165%) !important; -webkit-backdrop-filter: blur(20px) saturate(165%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22) !important;
      font-family: var(--rorabina-nav-font, inherit) !important; max-height: calc(100dvh - 150px) !important;
      overflow-y: auto !important; overflow-x: hidden !important; overscroll-behavior: contain !important; z-index: 1060 !important;
    }
    html.rorabina-dark-active :is(.glass-nav-pill .dropdown-menu, .split-more-dropdown, .split-item-popover, .split-download-dropdown, .rorabina-glass-popover) {
      background: rgba(15, 23, 42, 0.68) !important; color: #edefeb !important;
      border-color: rgba(237, 239, 235, 0.26) !important; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42) !important;
    }

    .split-more-wrapper, .split-item-popover-wrapper, .split-download-wrapper { position: relative !important; display: inline-flex !important; align-items: center !important; }
    .split-more-dropdown, .split-item-popover {
      display: none; position: absolute !important; bottom: calc(100% + ${POPOVER_GAP_PX}px) !important;
      right: 0 !important; width: max-content !important; min-width: 190px !important; max-width: calc(100vw - 24px) !important;
    }
    :is(.split-more-wrapper.is-open > .split-more-dropdown, .split-item-popover-wrapper.is-open > :is(.split-item-popover, .split-more-dropdown)) { display: block !important; }
    .split-download-dropdown { display: none; position: absolute !important; top: calc(100% + ${POPOVER_GAP_PX}px) !important; right: 0 !important; max-width: calc(100vw - 24px) !important; }
    @media (min-width: 769px) { .split-download-dropdown { width: 380px !important; min-width: 380px !important; } }
    .split-download-dropdown.is-ready-compact { width: max-content !important; min-width: 0 !important; }
    .split-download-wrapper.is-open > .split-download-dropdown { display: block !important; }
    :is(.glass-nav-pill .dropdown-menu, .split-more-dropdown, .split-item-popover) a { display: block !important; border-radius: 8px !important; padding: 8px 14px !important; text-decoration: none !important; }
    :is(.glass-nav-pill .dropdown-menu, .split-more-dropdown, .split-item-popover) a:hover { background: rgba(255, 255, 255, 0.14) !important; }
    @media (max-height: 520px) {
      :is(.split-download-dropdown, .split-more-dropdown, .split-item-popover, .rorabina-glass-popover, #split-dark-mode-dropdown, #pwa-cache-status) {
        max-height: calc(100dvh - 110px) !important; overflow-y: auto !important;
      }
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  window.rorabinaGlassNav = Object.assign(window.rorabinaGlassNav || {}, {
    topBarId: TOP_BAR_ID,
    bottomBarId: BOTTOM_BAR_ID,
    popoverGapPx: POPOVER_GAP_PX
  });
})();