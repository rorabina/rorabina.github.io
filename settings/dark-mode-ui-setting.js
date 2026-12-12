// Standalone Web Setting Module: Appearance Dialog Popover on Existing Top Nav Icon
(function initDarkModeUISetting() {
  const STORAGE_KEY = 'rorabina_dark_mode';
  const DARK_CLASS = 'rorabina-dark-active';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const EXISTING_BTN_ID = 'split-dark-mode-btn';
  const DROPDOWN_ID = 'split-dark-mode-dropdown';
  const DIALOG_STYLE_ID = 'rorabina-dark-mode-dialog-styles';
  const DOWNLOAD_BTN_ID = 'split-download-toggle-btn';

  const mediaQuery = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  function resolveDarkState(pref) {
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return Boolean(mediaQuery && mediaQuery.matches);
  }

  function fallbackGetPreference() {
    if (window.rorabinaDarkMode?.getPreference) return window.rorabinaDarkMode.getPreference();
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      return (val === 'on' || val === 'off' || val === 'system') ? val : 'system';
    } catch (_) {
      return 'system';
    }
  }

  function fallbackSetPreference(pref) {
    if (pref !== 'on' && pref !== 'off' && pref !== 'system') return;
    if (window.rorabinaDarkMode?.setPreference) {
      window.rorabinaDarkMode.setPreference(pref);
      updateDialogSelectionUI(pref);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch (_) {}
    const isDark = resolveDarkState(pref);
    document.documentElement.classList.toggle(DARK_CLASS, isDark);
    document.documentElement.setAttribute('data-rorabina-theme-pref', pref);
    document.documentElement.setAttribute('data-rorabina-theme-resolved', isDark ? 'dark' : 'light');
    updateDialogSelectionUI(pref);
  }

  function closeOtherPopovers() {
    document
      .querySelectorAll('#split-download-wrapper.is-open, #split-top-nav-bar .is-open, #split-bottom-nav-bar .is-open, .split-more-wrapper.is-open')
      .forEach((el) => {
        if (el.id !== WRAPPER_ID) {
          el.classList.remove('is-open');
          el.querySelectorAll('[aria-expanded="true"]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
        }
      });
  }

  function getAlignedTopOffset(topBar, wrapper) {
    const dlDropdown = document.getElementById('split-download-dropdown');
    if (dlDropdown) {
      const prevDisplay = dlDropdown.style.display;
      const prevVisibility = dlDropdown.style.visibility;
      const prevTop = dlDropdown.style.top;
      const dlWrapper = document.getElementById('split-download-wrapper');
      const wasOpen = dlWrapper?.classList.contains('is-open');
      if (!wasOpen) {
        dlDropdown.style.setProperty('display', 'block', 'important');
        dlDropdown.style.setProperty('visibility', 'hidden', 'important');
      }
      const dlRect = dlDropdown.getBoundingClientRect();
      if (!wasOpen) {
        if (prevDisplay) dlDropdown.style.display = prevDisplay;
        else dlDropdown.style.removeProperty('display');
        if (prevVisibility) dlDropdown.style.visibility = prevVisibility;
        else dlDropdown.style.removeProperty('visibility');
        if (prevTop) dlDropdown.style.top = prevTop;
        else dlDropdown.style.removeProperty('top');
      }
      if (dlRect && dlRect.top > 0) {
        return Math.round(dlRect.top);
      }
    }

    const baseRect = topBar ? topBar.getBoundingClientRect() : wrapper.getBoundingClientRect();
    return Math.max(56, Math.round(baseRect.bottom + 14));
  }

  function applyPopoverPlacement(wrapper, dropdown) {
    if (!wrapper || !dropdown || !wrapper.classList.contains('is-open')) return;

    const topBar = document.getElementById('split-top-nav-bar');
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const topRect = topBar ? topBar.getBoundingClientRect() : wrapper.getBoundingClientRect();
    const topPx = getAlignedTopOffset(topBar, wrapper);
    const maxHeightPx = Math.max(150, Math.round(vh - topPx - 90));

    dropdown.style.setProperty('position', 'fixed', 'important');
    dropdown.style.setProperty('top', `${topPx}px`, 'important');
    dropdown.style.setProperty('bottom', 'auto', 'important');
    dropdown.style.setProperty('max-height', `${maxHeightPx}px`, 'important');
    dropdown.style.setProperty('overflow-y', 'auto', 'important');
    dropdown.style.setProperty('display', 'block', 'important');
    dropdown.style.setProperty('visibility', 'visible', 'important');
    dropdown.style.setProperty('opacity', '1', 'important');
    dropdown.style.setProperty('z-index', '2000', 'important');

    if (vw <= 340) {
      dropdown.style.setProperty('left', '50%', 'important');
      dropdown.style.setProperty('right', 'auto', 'important');
      dropdown.style.setProperty('transform', 'translateX(-50%)', 'important');
    } else {
      const rightEdge = Math.max(12, Math.round(vw - topRect.right));
      dropdown.style.setProperty('right', `${rightEdge}px`, 'important');
      dropdown.style.setProperty('left', 'auto', 'important');
      dropdown.style.setProperty('transform', 'none', 'important');
    }
  }

  function openDarkDropdown(
    wrapper = document.getElementById(WRAPPER_ID),
    btn = document.getElementById(EXISTING_BTN_ID),
    dropdown = document.getElementById(DROPDOWN_ID)
  ) {
    if (!wrapper || !btn || !dropdown) return;
    closeOtherPopovers();
    wrapper.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    window.rorabinaGlassNav?.syncAllNavTypography?.();
    updateDialogSelectionUI(fallbackGetPreference());
    applyPopoverPlacement(wrapper, dropdown);
  }

  function closeDarkDropdown() {
    const wrapper = document.getElementById(WRAPPER_ID);
    const btn = document.getElementById(EXISTING_BTN_ID);
    const dropdown = document.getElementById(DROPDOWN_ID);
    if (wrapper) wrapper.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (dropdown) {
      dropdown.style.setProperty('display', 'none', 'important');
      dropdown.style.setProperty('visibility', 'hidden', 'important');
    }
  }

  function toggleDarkDropdown(
    wrapper = document.getElementById(WRAPPER_ID),
    btn = document.getElementById(EXISTING_BTN_ID),
    dropdown = document.getElementById(DROPDOWN_ID)
  ) {
    if (!wrapper || !btn || !dropdown) return;
    if (wrapper.classList.contains('is-open')) {
      closeDarkDropdown();
    } else {
      openDarkDropdown(wrapper, btn, dropdown);
    }
  }

  function injectDialogStyles() {
    const existing = document.getElementById(DIALOG_STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = DIALOG_STYLE_ID;
    style.textContent = `
      #${DROPDOWN_ID}.rorabina-glass-popover {
        display: none;
        position: fixed;
        top: 84px;
        right: 16px;
        left: auto;
        min-width: 184px;
        z-index: 2000;
      }

      #${WRAPPER_ID}.is-open #${DROPDOWN_ID}.rorabina-glass-popover {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
      }

      .rorabina-dm-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .rorabina-dm-title {
        font-family: var(--rorabina-nav-font, inherit);
        font-size: var(--rorabina-nav-font-size, inherit);
        font-weight: 700 !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, inherit);
        color: inherit;
      }

      .rorabina-dm-options {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .rorabina-dm-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 7px 10px;
        border-radius: 12px;
        border: 1px solid transparent;
        background: transparent;
        color: inherit;
        font-family: var(--rorabina-nav-font, inherit);
        font-size: var(--rorabina-nav-font-size, inherit);
        letter-spacing: var(--rorabina-nav-letter-spacing, inherit);
        cursor: pointer;
        text-align: left;
      }

      .rorabina-dm-option:hover {
        background: rgba(255, 255, 255, 0.12);
      }

      .rorabina-dm-option.is-selected {
        background: rgba(255, 255, 255, 0.14);
        border-color: rgba(255, 255, 255, 0.24);
      }

      .rorabina-dm-label {
        display: inline-flex;
        align-items: center;
        line-height: 1.25;
      }

      .rorabina-dm-radio {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 16px;
        width: 16px;
        height: 16px;
        padding: 0;
        border-radius: 999px;
        border: 1.5px solid currentColor;
        background: transparent;
        box-sizing: border-box;
        line-height: 0;
      }

      .rorabina-dm-radio::after {
        content: '';
        display: block;
        width: 0;
        height: 0;
        border-radius: 999px;
        background: #ffa600;
      }

      .rorabina-dm-option.is-selected .rorabina-dm-radio::after {
        width: 8px;
        height: 8px;
      }
    `;
    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    }
  }

  function updateDialogSelectionUI(pref = fallbackGetPreference()) {
    const dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) return;
    dropdown.querySelectorAll('.rorabina-dm-option').forEach((btn) => {
      const mode = btn.getAttribute('data-dm-mode');
      const selected = mode === pref;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
    });
  }

  function bindOtherPopoverTriggers() {
    const dlBtn = document.getElementById(DOWNLOAD_BTN_ID);
    if (dlBtn && !dlBtn.dataset.rorabinaClosesDarkMode) {
      dlBtn.dataset.rorabinaClosesDarkMode = 'true';
      dlBtn.addEventListener('click', () => {
        closeDarkDropdown();
      });
    }

    document.querySelectorAll('#split-top-nav-bar button, #split-top-nav-bar a').forEach((ctrl) => {
      if (ctrl.id === EXISTING_BTN_ID || ctrl.dataset.rorabinaClosesDarkMode) return;
      ctrl.dataset.rorabinaClosesDarkMode = 'true';
      ctrl.addEventListener('click', () => {
        closeDarkDropdown();
      });
    });
  }

  function buildDropdownContent(dropdown) {
    dropdown.setAttribute('role', 'radiogroup');
    dropdown.setAttribute('aria-label', 'Appearance');
    dropdown.innerHTML = `
      <div class="rorabina-dm-header">
        <div class="rorabina-dm-title">Appearance</div>
      </div>
      <div class="rorabina-dm-options">
        <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="off">
          <span class="rorabina-dm-label">Light</span>
          <span class="rorabina-dm-radio" aria-hidden="true"></span>
        </button>
        <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="on">
          <span class="rorabina-dm-label">Dark</span>
          <span class="rorabina-dm-radio" aria-hidden="true"></span>
        </button>
        <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="system">
          <span class="rorabina-dm-label">Device</span>
          <span class="rorabina-dm-radio" aria-hidden="true"></span>
        </button>
      </div>
    `;

    dropdown.querySelectorAll('.rorabina-dm-option').forEach((optBtn) => {
      optBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = optBtn.getAttribute('data-dm-mode');
        fallbackSetPreference(mode);
        closeDarkDropdown();
      });
    });
  }

  function attachToExistingDarkIcon() {
    bindOtherPopoverTriggers();

    const topBar = document.getElementById('split-top-nav-bar');
    if (!topBar) return;

    const topRight = topBar.querySelector('.split-top-right');
    const existingBtn = document.getElementById(EXISTING_BTN_ID);
    if (!topRight || !existingBtn) return;

    let wrapper = document.getElementById(WRAPPER_ID);
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.id = WRAPPER_ID;
      wrapper.style.position = 'relative';
      wrapper.style.display = 'inline-flex';
      wrapper.style.alignItems = 'center';

      const downloadWrapper = document.getElementById('split-download-wrapper');
      if (downloadWrapper && downloadWrapper.parentElement === topRight) {
        downloadWrapper.insertAdjacentElement('afterend', wrapper);
      } else if (existingBtn.parentElement === topRight) {
        topRight.insertBefore(wrapper, existingBtn);
      }
    }

    const isCurrentlyOpen = wrapper.classList.contains('is-open');
    if (existingBtn.tagName === 'A' && (!existingBtn.getAttribute('href') || existingBtn.getAttribute('href') === '#')) {
      existingBtn.setAttribute('href', 'javascript:void(0)');
    }
    existingBtn.setAttribute('aria-expanded', String(isCurrentlyOpen));

    let dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = DROPDOWN_ID;
      dropdown.className = 'rorabina-glass-popover';
      buildDropdownContent(dropdown);
    } else if (!dropdown.classList.contains('rorabina-glass-popover')) {
      dropdown.classList.add('rorabina-glass-popover');
    }

    if (existingBtn.parentElement !== wrapper) {
      wrapper.appendChild(existingBtn);
    }
    if (dropdown.parentElement !== wrapper) {
      wrapper.appendChild(dropdown);
    }

    if (isCurrentlyOpen) {
      applyPopoverPlacement(wrapper, dropdown);
    } else {
      dropdown.style.setProperty('display', 'none', 'important');
      dropdown.style.setProperty('visibility', 'hidden', 'important');
    }

    if (!existingBtn.dataset.rorabinaDmBound) {
      existingBtn.dataset.rorabinaDmBound = 'true';
      existingBtn.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          toggleDarkDropdown(wrapper, existingBtn, dropdown);
        },
        true
      );
    }

    window.rorabinaGlassNav?.syncAllNavTypography?.();
    updateDialogSelectionUI(fallbackGetPreference());
  }

  window.rorabinaAppearancePopover = {
    open: () => openDarkDropdown(),
    close: () => closeDarkDropdown(),
    toggle: () => toggleDarkDropdown()
  };

  function syncUI() {
    injectDialogStyles();
    attachToExistingDarkIcon();
    updateDialogSelectionUI(fallbackGetPreference());
  }

  document.addEventListener('click', (e) => {
    const wrapper = document.getElementById(WRAPPER_ID);
    const btn = document.getElementById(EXISTING_BTN_ID);
    if (wrapper && !wrapper.contains(e.target) && (!btn || !btn.contains(e.target))) {
      closeDarkDropdown();
    }
  });

  window.addEventListener('resize', () => {
    const wrapper = document.getElementById(WRAPPER_ID);
    const dropdown = document.getElementById(DROPDOWN_ID);
    if (wrapper?.classList.contains('is-open') && dropdown) {
      applyPopoverPlacement(wrapper, dropdown);
    }
  });

  syncUI();

  if (window.rorabinaDarkMode && typeof window.rorabinaDarkMode.onChange === 'function') {
    window.rorabinaDarkMode.onChange(({ pref }) => {
      updateDialogSelectionUI(pref);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncUI);
  }
  window.addEventListener('load', () => {
    syncUI();
    setTimeout(syncUI, 200);
  });

  const navObserver = new MutationObserver(() => {
    if (document.getElementById(EXISTING_BTN_ID) || document.getElementById(DOWNLOAD_BTN_ID)) {
      attachToExistingDarkIcon();
    }
  });
  navObserver.observe(document.documentElement, { childList: true, subtree: true });
})();