// Standalone Web Setting Module: Appearance Dialog Popover on Existing Top Nav Icon
(function initDarkModeUISetting() {
  const core = window.rorabinaDarkMode || {};
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const EXISTING_BTN_ID = 'split-dark-mode-btn';
  const DROPDOWN_ID = 'split-dark-mode-dropdown';
  const DIALOG_STYLE_ID = 'rorabina-dark-mode-dialog-styles';
  const DOWNLOAD_BTN_ID = 'split-download-toggle-btn';

  function getPref() {
    return typeof core.getPreference === 'function' ? core.getPreference() : 'system';
  }

  function setPref(pref) {
    if (pref !== 'on' && pref !== 'off' && pref !== 'system') return;
    if (typeof core.setPreference === 'function') {
      core.setPreference(pref);
    }
    updateDialogSelectionUI(pref);
  }

  function closeOtherPopovers() {
    if (typeof window.rorabinaGlassNav?.closeAllPopovers === 'function') {
      window.rorabinaGlassNav.closeAllPopovers(WRAPPER_ID);
      return;
    }
    document
      .querySelectorAll('#split-download-wrapper.is-open, #split-top-nav-bar .is-open, #split-bottom-nav-bar .is-open, .split-more-wrapper.is-open')
      .forEach((el) => {
        if (el.id !== WRAPPER_ID) {
          el.classList.remove('is-open');
          el.querySelectorAll('[aria-expanded="true"]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
        }
      });
  }

  function applyPopoverPlacement(wrapper, dropdown) {
    if (!wrapper || !dropdown || !wrapper.classList.contains('is-open')) return;
    const helper = window.rorabinaGlassNav?.positionDropdownBelowTopBar;
    if (typeof helper === 'function') {
      helper(wrapper, dropdown);
    } else {
      dropdown.style.setProperty('position', 'absolute', 'important');
      dropdown.style.setProperty('top', 'calc(100% + 28px)', 'important');
      dropdown.style.setProperty('right', '0px', 'important');
      dropdown.style.setProperty('left', 'auto', 'important');
      dropdown.style.setProperty('transform', 'none', 'important');
    }
    dropdown.style.setProperty('display', 'block', 'important');
    dropdown.style.setProperty('visibility', 'visible', 'important');
    dropdown.style.setProperty('opacity', '1', 'important');
    dropdown.style.setProperty('z-index', '1065', 'important');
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
    updateDialogSelectionUI(getPref());
    applyPopoverPlacement(wrapper, dropdown);
  }

  function closeDarkDropdown() {
    const wrapper = document.getElementById(WRAPPER_ID);
    const btn = document.getElementById(EXISTING_BTN_ID);
    const dropdown = document.getElementById(DROPDOWN_ID);
    wrapper?.classList.remove('is-open');
    btn?.setAttribute('aria-expanded', 'false');
    if (dropdown) {
      dropdown.style.setProperty('display', 'none', 'important');
      dropdown.style.setProperty('visibility', 'hidden', 'important');
    }
  }

  function toggleDarkDropdown() {
    const wrapper = document.getElementById(WRAPPER_ID);
    if (!wrapper) return;
    if (wrapper.classList.contains('is-open')) closeDarkDropdown();
    else openDarkDropdown();
  }

  function injectDialogStyles() {
    const existing = document.getElementById(DIALOG_STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = DIALOG_STYLE_ID;
    style.textContent = `
      #${DROPDOWN_ID}.rorabina-glass-popover {
        display: none;
        position: absolute;
        top: calc(100% + 28px);
        right: 0;
        left: auto;
        min-width: 184px;
        z-index: 1065;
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
        border-radius: 8px !important;
        border: 1px solid transparent !important;
        background: transparent !important;
        color: inherit;
        font-family: var(--rorabina-nav-font, inherit);
        font-size: var(--rorabina-nav-font-size, inherit);
        letter-spacing: var(--rorabina-nav-letter-spacing, inherit);
        cursor: pointer;
        text-align: left;
        transition: background-color 110ms ease, border-color 110ms ease !important;
      }

      .rorabina-dm-option.is-selected {
        background: rgba(255, 255, 255, 0.08) !important;
        border-color: rgba(255, 255, 255, 0.16) !important;
      }

      .rorabina-dm-option:hover,
      .rorabina-dm-option:focus-visible {
        background: rgba(255, 255, 255, 0.18) !important;
        border-color: rgba(255, 255, 255, 0.32) !important;
      }

      .rorabina-dm-options:has(.rorabina-dm-option:hover) .rorabina-dm-option.is-selected:not(:hover) {
        background: transparent !important;
        border-color: transparent !important;
      }

      .rorabina-dm-label {
        display: inline-flex;
        align-items: center;
        line-height: 1.25;
      }

      .rorabina-dm-radio {
        position: relative;
        display: block;
        flex: 0 0 18px;
        width: 18px;
        height: 18px;
        padding: 0;
        border-radius: 50%;
        border: 2px solid currentColor;
        background: transparent;
        box-sizing: border-box;
      }

      .rorabina-dm-radio::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: currentColor;
        transform: translate(-50%, -50%) scale(0);
      }

      .rorabina-dm-option.is-selected .rorabina-dm-radio::after {
        transform: translate(-50%, -50%) scale(1);
      }
    `;
    if (!existing) (document.head || document.documentElement).appendChild(style);
  }

  function updateDialogSelectionUI(pref = getPref()) {
    const dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) return;
    dropdown.querySelectorAll('.rorabina-dm-option').forEach((btn) => {
      const selected = btn.getAttribute('data-dm-mode') === pref;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
    });
  }

  function bindOtherPopoverTriggers() {
    document.querySelectorAll(`#${DOWNLOAD_BTN_ID}, #split-top-nav-bar button, #split-top-nav-bar a`).forEach((ctrl) => {
      if (ctrl.id === EXISTING_BTN_ID || ctrl.dataset.rorabinaClosesDarkMode) return;
      ctrl.dataset.rorabinaClosesDarkMode = 'true';
      ctrl.addEventListener('click', closeDarkDropdown);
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
        setPref(optBtn.getAttribute('data-dm-mode'));
        closeDarkDropdown();
      });
    });
  }

  function ensureButtonElement(el) {
    if (!el || el.tagName === 'BUTTON') {
      if (el && !el.getAttribute('type')) el.setAttribute('type', 'button');
      return el;
    }

    const button = document.createElement('button');
    button.type = 'button';
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name === 'href' || attr.name === 'type') return;
      button.setAttribute(attr.name, attr.value);
    });
    while (el.firstChild) {
      button.appendChild(el.firstChild);
    }
    el.replaceWith(button);
    return button;
  }

  function attachToExistingDarkIcon() {
    bindOtherPopoverTriggers();
    const topBar = document.getElementById('split-top-nav-bar');
    const topRight = topBar?.querySelector('.split-top-right');
    let existingBtn = document.getElementById(EXISTING_BTN_ID);
    if (!topRight || !existingBtn) return;

    existingBtn = ensureButtonElement(existingBtn);

    let wrapper = document.getElementById(WRAPPER_ID);
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.id = WRAPPER_ID;
      wrapper.style.position = 'relative';
      wrapper.style.display = 'inline-flex';
      wrapper.style.alignItems = 'center';

      const downloadWrapper = document.getElementById('split-download-wrapper');
      if (downloadWrapper?.parentElement === topRight) {
        downloadWrapper.insertAdjacentElement('afterend', wrapper);
      } else if (existingBtn.parentElement === topRight) {
        topRight.insertBefore(wrapper, existingBtn);
      }
    }

    const isCurrentlyOpen = wrapper.classList.contains('is-open');
    existingBtn.setAttribute('aria-expanded', String(isCurrentlyOpen));

    let dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = DROPDOWN_ID;
      dropdown.className = 'rorabina-glass-popover';
      buildDropdownContent(dropdown);
    } else {
      dropdown.classList.add('rorabina-glass-popover');
    }

    if (existingBtn.parentElement !== wrapper) wrapper.appendChild(existingBtn);
    if (dropdown.parentElement !== wrapper) wrapper.appendChild(dropdown);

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
          toggleDarkDropdown();
        },
        true
      );
    }

    window.rorabinaGlassNav?.syncAllNavTypography?.();
    updateDialogSelectionUI(getPref());
  }

  window.rorabinaAppearancePopover = {
    open: openDarkDropdown,
    close: closeDarkDropdown,
    toggle: toggleDarkDropdown
  };

  function syncUI() {
    injectDialogStyles();
    attachToExistingDarkIcon();
    updateDialogSelectionUI(getPref());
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

  if (typeof core.onChange === 'function') {
    core.onChange(({ pref }) => updateDialogSelectionUI(pref));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncUI, { once: true });
  }
  window.addEventListener('load', () => {
    syncUI();
    setTimeout(syncUI, 200);
  }, { once: true });

  new MutationObserver(() => {
    if (document.getElementById(EXISTING_BTN_ID) || document.getElementById(DOWNLOAD_BTN_ID)) {
      attachToExistingDarkIcon();
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();