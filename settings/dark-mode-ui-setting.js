// Standalone Web Setting Module: Dark Mode Dialog Popover on Existing Top Nav Icon
(function initDarkModeUISetting() {
  const STORAGE_KEY = 'rorabina_dark_mode';
  const DARK_CLASS = 'rorabina-dark-active';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const EXISTING_BTN_ID = 'split-dark-mode-btn';
  const DROPDOWN_ID = 'split-dark-mode-dropdown';
  const DIALOG_STYLE_ID = 'rorabina-dark-mode-dialog-styles';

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

  function injectDialogStyles() {
    const existing = document.getElementById(DIALOG_STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = DIALOG_STYLE_ID;
    style.textContent = `
      #${DROPDOWN_ID} {
        display: none;
        position: absolute;
        top: calc(100% + 20px);
        right: 0;
        left: auto;
        min-width: 210px;
        padding: 12px 14px;
        border-radius: 20px;
        background: rgba(15, 23, 42, 0.92);
        backdrop-filter: blur(16px) saturate(145%);
        -webkit-backdrop-filter: blur(16px) saturate(145%);
        border: 1px solid rgba(255, 255, 255, 0.24);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
        color: #f8fafc;
        z-index: 1065;
      }

      #${WRAPPER_ID}.is-open #${DROPDOWN_ID} {
        display: block;
      }

      .rorabina-dm-title {
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 8px;
        letter-spacing: 0.02em;
      }

      .rorabina-dm-options {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .rorabina-dm-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 7px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
      }

      .rorabina-dm-option:hover {
        background: rgba(255, 255, 255, 0.14);
      }

      .rorabina-dm-option.is-selected {
        border-color: #ffa600;
        background: rgba(255, 166, 0, 0.16);
        color: #ffa600;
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

  function attachToExistingDarkIcon() {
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
      dropdown.setAttribute('role', 'radiogroup');
      dropdown.setAttribute('aria-label', 'Dark Mode');
      dropdown.innerHTML = `
        <div class="rorabina-dm-title">Dark Mode</div>
        <div class="rorabina-dm-options">
          <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="on">
            <span>On</span>
            <span>●</span>
          </button>
          <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="off">
            <span>Off</span>
            <span>●</span>
          </button>
          <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="system">
            <span>System</span>
            <span>Auto</span>
          </button>
        </div>
      `;

      dropdown.querySelectorAll('.rorabina-dm-option').forEach((optBtn) => {
        optBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const mode = optBtn.getAttribute('data-dm-mode');
          fallbackSetPreference(mode);
          wrapper.classList.remove('is-open');
          existingBtn.setAttribute('aria-expanded', 'false');
        });
      });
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

        const dlWrapper = document.getElementById('split-download-wrapper');
        if (dlWrapper) {
          dlWrapper.classList.remove('is-open');
          document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
        }

        const willOpen = !wrapper.classList.contains('is-open');
        wrapper.classList.toggle('is-open', willOpen);
        existingBtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) {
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
    const btn = document.getElementById(EXISTING_BTN_ID);
    if (wrapper && !wrapper.contains(e.target)) {
      wrapper.classList.remove('is-open');
      btn?.setAttribute('aria-expanded', 'false');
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
    if (document.getElementById(EXISTING_BTN_ID)) {
      attachToExistingDarkIcon();
    }
  });
  navObserver.observe(document.documentElement, { childList: true, subtree: true });
})();