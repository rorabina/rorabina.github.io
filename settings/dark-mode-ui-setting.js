// Standalone Web Setting Module: Dark Mode Dialog Popover on Existing Top Nav Icon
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
    if (window.rorabinaDarkMode?.setPreference) {
      window.rorabinaDarkMode.setPreference(pref);
      return;
    }
    if (pref !== 'on' && pref !== 'off' && pref !== 'system') return;
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch (_) {}
    const isDark = pref === 'on' ? true : pref === 'off' ? false : Boolean(mediaQuery && mediaQuery.matches);
    document.documentElement.classList.toggle(DARK_CLASS, isDark);
    document.documentElement.setAttribute('data-rorabina-theme-pref', pref);
    document.documentElement.setAttribute('data-rorabina-theme-resolved', isDark ? 'dark' : 'light');
    updateDialogSelectionUI(pref);
  }

  function closeDarkDropdown() {
    const wrapper = document.getElementById(WRAPPER_ID);
    const btn = document.getElementById(EXISTING_BTN_ID);
    if (wrapper) wrapper.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function closeOtherPopovers() {
    if (typeof window.rorabinaGlassNav?.closeAllPopovers === 'function') {
      window.rorabinaGlassNav.closeAllPopovers(WRAPPER_ID);
      return;
    }
    document.querySelectorAll('#split-download-wrapper.is-open, #split-top-nav-bar .is-open').forEach((el) => {
      if (el.id !== WRAPPER_ID) {
        el.classList.remove('is-open');
        el.querySelectorAll('[aria-expanded="true"]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
      }
    });
  }

  function syncNavFontVariable() {
    const navSample =
      document.querySelector('#split-top-nav-bar a, #split-top-nav-bar span, #split-top-nav-bar button, .navbar a, .navbar span') ||
      document.body;
    if (!navSample) return;
    try {
      const computedFont = window.getComputedStyle(navSample).fontFamily;
      if (computedFont) {
        document.documentElement.style.setProperty('--rorabina-nav-font', computedFont);
      }
    } catch (_) {}
  }

  function injectDialogStyles() {
    const existing = document.getElementById(DIALOG_STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = DIALOG_STYLE_ID;
    style.textContent = `
      #${DROPDOWN_ID}.rorabina-glass-popover {
        display: none;
        position: absolute;
        top: calc(100% + 14px);
        right: 0;
        left: auto;
        min-width: 204px;
        z-index: 1065;
      }

      #${WRAPPER_ID}.is-open #${DROPDOWN_ID}.rorabina-glass-popover {
        display: block;
      }

      .rorabina-dm-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }

      .rorabina-dm-title {
        font-family: var(--rorabina-nav-font, inherit);
        font-size: 0.9rem;
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: 0.01em;
        color: var(--pop-text);
      }

      .rorabina-dm-options {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .rorabina-dm-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--pop-text);
        font-family: var(--rorabina-nav-font, inherit);
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.3;
        cursor: pointer;
        text-align: left;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }

      .rorabina-dm-option:hover {
        background: var(--pop-hover-bg);
      }

      .rorabina-dm-option.is-selected {
        background: var(--pop-active-bg);
        border-color: rgba(255, 166, 0, 0.35);
        font-weight: 600;
      }

      .rorabina-dm-label-group {
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1px;
      }

      .rorabina-dm-sub {
        font-size: 0.72rem;
        font-weight: 400;
        color: var(--pop-muted);
      }

      .rorabina-dm-radio {
        position: relative;
        flex: 0 0 16px;
        width: 16px;
        height: 16px;
        border-radius: 999px;
        border: 1.5px solid var(--pop-muted);
        background: transparent;
        box-sizing: border-box;
        transition: border-color 0.16s ease, background-color 0.16s ease;
      }

      .rorabina-dm-option.is-selected .rorabina-dm-radio {
        border-color: var(--pop-accent);
      }

      .rorabina-dm-option.is-selected .rorabina-dm-radio::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--pop-accent);
        transform: translate(-50%, -50%);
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

  function positionDarkDropdown(wrapper, dropdown) {
    const helper = window.rorabinaGlassNav?.positionDropdownBelowTopBar;
    if (typeof helper === 'function') {
      helper(wrapper, dropdown);
    }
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

  function attachToExistingDarkIcon() {
    syncNavFontVariable();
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

    if (existingBtn.tagName === 'A' && (!existingBtn.getAttribute('href') || existingBtn.getAttribute('href') === '#')) {
      existingBtn.setAttribute('href', 'javascript:void(0)');
    }
    existingBtn.setAttribute('aria-expanded', 'false');

    let dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = DROPDOWN_ID;
      dropdown.className = 'rorabina-glass-popover';
      dropdown.setAttribute('role', 'radiogroup');
      dropdown.setAttribute('aria-label', 'Dark Mode');
      dropdown.innerHTML = `
        <div class="rorabina-dm-header">
          <div class="rorabina-dm-title">Dark Mode</div>
        </div>
        <div class="rorabina-dm-options">
          <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="on">
            <span class="rorabina-dm-label-group">
              <span>On</span>
            </span>
            <span class="rorabina-dm-radio" aria-hidden="true"></span>
          </button>
          <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="off">
            <span class="rorabina-dm-label-group">
              <span>Off</span>
            </span>
            <span class="rorabina-dm-radio" aria-hidden="true"></span>
          </button>
          <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="system">
            <span class="rorabina-dm-label-group">
              <span>System</span>
              <span class="rorabina-dm-sub">Match device</span>
            </span>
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
    } else if (!dropdown.classList.contains('rorabina-glass-popover')) {
      dropdown.classList.add('rorabina-glass-popover');
    }

    if (existingBtn.parentElement !== wrapper) {
      wrapper.appendChild(existingBtn);
    }
    if (dropdown.parentElement !== wrapper) {
      wrapper.appendChild(dropdown);
    }

    if (!existingBtn.dataset.rorabinaDmBound) {
      existingBtn.dataset.rorabinaDmBound = 'true';
      existingBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        closeOtherPopovers();

        const willOpen = !wrapper.classList.contains('is-open');
        wrapper.classList.toggle('is-open', willOpen);
        existingBtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) {
          syncNavFontVariable();
          updateDialogSelectionUI(fallbackGetPreference());
          positionDarkDropdown(wrapper, dropdown);
        }
      });
    }

    updateDialogSelectionUI(fallbackGetPreference());
  }

  function syncUI() {
    injectDialogStyles();
    attachToExistingDarkIcon();
    updateDialogSelectionUI(fallbackGetPreference());
  }

  document.addEventListener('click', (e) => {
    const wrapper = document.getElementById(WRAPPER_ID);
    if (wrapper && !wrapper.contains(e.target)) {
      closeDarkDropdown();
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