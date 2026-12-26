// Standalone Web Setting: Split Navbar Popover Positioning
(function applyGlassNavPositionSetting() {
  const ns = window.rorabinaGlassNav || {};
  const TOP_BAR_ID = ns.topBarId || 'split-top-nav-bar';
  const BOTTOM_BAR_ID = ns.bottomBarId || 'split-bottom-nav-bar';
  const POPOVER_GAP_PX = ns.popoverGapPx || 12;
  const SHORT_HEIGHT_MAX = 520;

  function isShortViewport() {
    const vh = document.documentElement.clientHeight || window.innerHeight;
    return vh <= SHORT_HEIGHT_MAX;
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
    ['position', 'width', 'min-width', 'left', 'right', 'transform'].forEach((prop) => {
      dropdownEl.style.removeProperty(prop);
    });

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
    const popWidth = Math.min(dropdownEl.getBoundingClientRect().width, Math.max(0, vw - margin * 2));

    const triggerCenter = triggerRect.left + triggerRect.width / 2;
    let desiredLeft = triggerCenter - popWidth / 2;

    if (desiredLeft < margin || desiredLeft + popWidth > vw - margin) {
      const items = bottomBar ? Array.from(bottomBar.querySelectorAll('.split-bottom-nav > *')) : [];
      const firstRect = items[0]?.getBoundingClientRect();
      const lastRect = items[items.length - 1]?.getBoundingClientRect();

      if (triggerCenter <= vw / 2) {
        desiredLeft = firstRect ? Math.max(margin, firstRect.left) : margin;
      } else {
        const rightAnchor = lastRect ? Math.min(vw - margin, lastRect.right) : vw - margin;
        desiredLeft = rightAnchor - popWidth;
      }

      desiredLeft = Math.max(margin, Math.min(desiredLeft, vw - margin - popWidth));
    }

    const offsetLeftPx = Math.round((desiredLeft - wrapperRect.left) / zoom);
    dropdownEl.style.setProperty('left', `${offsetLeftPx}px`, 'important');
    dropdownEl.style.setProperty('right', 'auto', 'important');
    dropdownEl.style.setProperty('transform', 'none', 'important');
  }

  window.rorabinaGlassNav = Object.assign(window.rorabinaGlassNav || {}, {
    isShortViewport,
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
})();