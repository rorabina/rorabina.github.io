// Standalone Web Setting Module: Dark Mode Dialog Popover on Existing Top Nav Icon
(function initDarkModeUISetting() {
  const STORAGE_KEY = 'rorabina_dark_mode';
  const DARK_CLASS = 'rorabina-dark-active';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const EXISTING_BTN_ID = 'split-dark-mode-btn';
  const DROPDOWN_ID = 'split-dark-mode-dropdown';
  const DIALOG_STYLE_ID = 'rorabina-dark-mode-dialog-styles';
  const DOWNLOAD_WRAPPER_ID = 'split-download-wrapper';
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

  function closeOtherNavPopovers() {
    const dlWrapper = document.getElementById(DOWNLOAD_WRAPPER_ID);
    if (dlWrapper) {
      dlWrapper.classList.remove('is-open');
      dlWrapper.querySelectorAll('[aria-expanded="true"]').forEach((el) => {
        el.setAttribute('aria-expanded', 'false');
      });
    }
    document.getElementById(DOWNLOAD_BTN_ID)?.setAttribute('aria-expanded', 'false');

    document.querySelectorAll('#split-top-nav-bar .is-open, #split-bottom-nav-bar .is-open').forEach((el) => {
      if (el.id !== WRAPPER_ID) {
        el.classList.remove('is-open');
        el.querySelectorAll('[aria-expanded="true"]').forEach((child) => {
          child.setAttribute('aria-expanded', 'false');
        });
      }
    });
  }

  function injectDialogStyles() {
    const existing = document.getElementById(DIALOG_STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = DIALOG_STYLE_ID;
    style.textContent = `
      #${DROPDOWN_ID} {
        --dm-glass-bg: var(--rorabina-glass-bg, var(--glass-bg, rgba(255, 255, 255, 0.14)));
        --dm-glass-border: var(--rorabina-glass-border, var(--glass-border, rgba(255, 255, 255, 0.24)));
        --dm-glass-shadow: var(--rorabina-glass-shadow, var(--glass-shadow, 0 12px 32px rgba(0, 0, 0, 0.24)));
        --dm-glass-blur: var(--rorabina-glass-blur, var(--glass-blur, blur(18px) saturate(155%)));
        --dm-popover-padding: var(--rorabina-popover-padding, var(--nav-popover-padding, 14px 16px));
        --dm-nav-accent: var(--rorabina-nav-accent, var(--nav-accent-color, #ffa600));
        --dm-nav-text: var(--rorabina-nav-text, var(--nav-text-color, inherit));

        display: none;
        position: absolute;
        top: calc(100% + 20px);
        right: 0;
        left: auto;
        min-width: 210px;
        padding: var(--dm-popover-padding);
        border-radius: 20px;
        background: var(--dm-glass-bg);
        backdrop-filter: var(--dm-glass-blur);
        -webkit-backdrop-filter: var(--dm-glass-blur);
        border: 1px solid var(--dm-glass-border);
        box-shadow: var(--dm-glass-shadow);
        color: var(--dm-nav-text);
        font-family: inherit;
        z-index: 1065;
      }

      html.rorabina-dark-active #${DROPDOWN_ID} {
        --dm-glass-bg: var(--rorabina-dark-glass-bg, var(--rorabina-glass-bg, rgba(15, 23, 42, 0.42)));
      }

      #${WRAPPER_ID}.is-open #${DROPDOWN_ID} {
        display: block;
      }

      .rorabina-dm-title {
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 10px;
        letter-spacing: 0.02em;
        color: var(--dm-nav-accent);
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
        padding: 8px 12px;
        border-radius: 12px;
        border: 1px solid var(--dm-glass-border);
        background: transparent;
        color: var(--dm-nav-text);
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
      }

      .rorabina-dm-option:hover {
        background: rgba(255, 255, 255, 0.12);
        color: var(--dm-nav-accent);
      }

      .rorabina-dm-option.is-selected {
        border-color: var(--dm-nav-accent);
        background: rgba(255, 166, 0, 0.16);
        color: var(--dm-nav-accent);
        font-weight: 700;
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

  function bindDownloadDismissListener() {
    const dlBtn = document.getElementById(DOWNLOAD_BTN_ID);
    if (dlBtn && !dlBtn.dataset.rorabinaClosesDarkMode) {
      dlBtn.dataset.rorabinaClosesDarkMode = 'true';
      dlBtn.addEventListener('click', () => {
        closeDarkDropdown();
      });
    }
  }

  function attachToExistingDarkIcon() {
    bindDownloadDismissListener();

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

      const downloadWrapper = document.getElementById(DOWNLOAD_WRAPPER_ID);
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
          closeDarkDropdown();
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

        closeOtherNavPopovers();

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