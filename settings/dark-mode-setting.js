// Standalone Web Setting: Dark Mode Dialog, System Sync & Scoped Theme Overrides
(function applyDarkModeSetting() {
  const STORAGE_KEY = 'rorabina_dark_mode'; // 'on' | 'off' | 'system'
  const DARK_CLASS = 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const BTN_ID = 'split-dark-mode-toggle-btn';
  const DROPDOWN_ID = 'split-dark-mode-dropdown';

  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSavedPreference() {
    const val = localStorage.getItem(STORAGE_KEY);
    return (val === 'on' || val === 'off' || val === 'system') ? val : 'system';
  }

  function isSystemDark() {
    return Boolean(mediaQuery && mediaQuery.matches);
  }

  function resolveIsDark(pref = getSavedPreference()) {
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return isSystemDark();
  }

  function markFullBgImageSections() {
    document.querySelectorAll('section, header, [class*="cid-"]').forEach((sec) => {
      if (sec.closest('#split-top-nav-bar, #split-bottom-nav-bar, #' + WRAPPER_ID)) return;

      const inlineStyle = (sec.getAttribute('style') || '').toLowerCase();
      const hasInlineBgImage = inlineStyle.includes('background-image') && !inlineStyle.includes('background-image: none');
      const hasParallax = Boolean(sec.querySelector('.mbr-parallax-background'));
      const hasBgMediaImg = Boolean(sec.querySelector(':scope > .mbr-background-image, :scope > .image-wrapper > img, :scope > .mbr-figure > img'));
      const hasFullBgAttr = Boolean(sec.getAttribute('data-bg-video') || sec.classList.contains('mbr-fullscreen'));

      if (hasInlineBgImage || hasParallax || hasBgMediaImg || hasFullBgAttr) {
        sec.setAttribute('data-rorabina-has-bg-image', 'true');
      }
    });
  }

  function injectDarkModeStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html.${DARK_CLASS} body {
        background-color: #000000 !important;
        color: #a6a99c !important;
      }

      /* Non-background-image sections and containers */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([class*="menu"]):not(.carousel):not(.embla),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([class*="menu"]):not(.carousel):not(.embla) > .container,
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([class*="menu"]):not(.carousel):not(.embla) > .container-fluid,
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]) {
        background-color: #000000 !important;
      }

      /* Explicitly keep blocks with full background images untouched */
      html.${DARK_CLASS} [data-rorabina-has-bg-image="true"],
      html.${DARK_CLASS} [data-rorabina-has-bg-image="true"] * {
        /* Intentionally preserved */
      }

      /* Title 1 & 2 outside protected full-bg blocks */
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) > h1,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) > h2,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) > .display-1,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) > .display-2,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) h1:not(.mbr-card-title):not(.card-title),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) h2:not(.mbr-card-title):not(.card-title) {
        color: #ffa600 !important;
      }

      /* General text (outside or inside non-protected containers) */
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) p:not(.mbr-card-title):not(.card-title),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) li,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) small,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) label,
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) .mbr-text:not(.mbr-card-title):not(.card-title),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]) .display-7:not(.mbr-card-title):not(.card-title) {
        color: #a6a99c !important;
      }

      /* Features blocks & cards (e.g., Features 017-kz) */
      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} [class*="features"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} [class*="features"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} [class*="features"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} .mbr-card:not([data-rorabina-has-bg-image="true"]) {
        background-color: #0f172a !important;
        color: #a6a99c !important;
      }

      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .card-title,
      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .mbr-card-title,
      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .card-box .mbr-section-title,
      html.${DARK_CLASS} section[id^="features"]:not([data-rorabina-has-bg-image="true"]) .item-title,
      html.${DARK_CLASS} [class*="features"]:not([data-rorabina-has-bg-image="true"]) .card-title,
      html.${DARK_CLASS} [class*="features"]:not([data-rorabina-has-bg-image="true"]) .mbr-card-title,
      html.${DARK_CLASS} [class*="features"]:not([data-rorabina-has-bg-image="true"]) .item-title {
        color: #ffa600 !important;
      }

      /* Dialog popover styling matching glass nav */
      #${DROPDOWN_ID} {
        display: none;
        position: absolute;
        top: calc(100% + 20px);
        right: 0;
        left: auto;
        min-width: 220px;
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
    document.head.appendChild(style);
  }

  function updateDialogSelectionUI(pref) {
    const dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) return;
    dropdown.querySelectorAll('.rorabina-dm-option').forEach((btn) => {
      const mode = btn.getAttribute('data-dm-mode');
      const selected = mode === pref;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
    });
  }

  function applyTheme(pref = getSavedPreference()) {
    markFullBgImageSections();
    const activeDark = resolveIsDark(pref);
    document.documentElement.classList.toggle(DARK_CLASS, activeDark);
    document.documentElement.setAttribute('data-rorabina-theme-pref', pref);
    document.documentElement.setAttribute('data-rorabina-theme-resolved', activeDark ? 'dark' : 'light');
    updateDialogSelectionUI(pref);
  }

  function setPreference(pref) {
    if (pref !== 'on' && pref !== 'off' && pref !== 'system') return;
    localStorage.setItem(STORAGE_KEY, pref);
    applyTheme(pref);
  }

  function positionDarkDropdown(wrapper, dropdown) {
    const helper = window.rorabinaGlassNav?.positionDropdownBelowTopBar;
    if (typeof helper === 'function') {
      helper(wrapper, dropdown);
    }
  }

  function mountDarkModeControl() {
    const topBar = document.getElementById('split-top-nav-bar');
    if (!topBar) return;

    const topRight = topBar.querySelector('.split-top-right');
    if (!topRight || document.getElementById(WRAPPER_ID)) return;

    const wrapper = document.createElement('div');
    wrapper.id = WRAPPER_ID;
    wrapper.className = 'split-download-wrapper';
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-flex';
    wrapper.style.alignItems = 'center';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = BTN_ID;
    btn.className = 'split-nav-item';
    btn.setAttribute('aria-label', 'Dark Mode Settings');
    btn.setAttribute('title', 'Dark Mode Settings');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `<span class="split-item-icon" aria-hidden="true">🌓</span>`;

    const sampleLink = document.querySelector('nav.navbar .nav-link') || topBar.querySelector('.split-nav-item');
    if (window.rorabinaGlassNav?.copyTypography && sampleLink) {
      window.rorabinaGlassNav.copyTypography(sampleLink, btn, sampleLink);
    }

    const dropdown = document.createElement('div');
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

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Close offline dropdown if open so popovers don't overlap
      const dlWrapper = document.getElementById('split-download-wrapper');
      if (dlWrapper) {
        dlWrapper.classList.remove('is-open');
        document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
      }

      const willOpen = !wrapper.classList.contains('is-open');
      wrapper.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        updateDialogSelectionUI(getSavedPreference());
        positionDarkDropdown(wrapper, dropdown);
      }
    });

    dropdown.querySelectorAll('.rorabina-dm-option').forEach((optBtn) => {
      optBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = optBtn.getAttribute('data-dm-mode');
        setPreference(mode);
        wrapper.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) {
        wrapper.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    wrapper.appendChild(btn);
    wrapper.appendChild(dropdown);

    // Place right beside the offline download button on the rightmost part of top nav
    const downloadWrapper = document.getElementById('split-download-wrapper');
    if (downloadWrapper && downloadWrapper.parentElement === topRight) {
      downloadWrapper.insertAdjacentElement('afterend', wrapper);
    } else {
      topRight.appendChild(wrapper);
    }

    updateDialogSelectionUI(getSavedPreference());
  }

  function syncAll() {
    injectDarkModeStyles();
    markFullBgImageSections();
    mountDarkModeControl();
    applyTheme(getSavedPreference());
  }

  // Run immediately to prevent light flash in dark/system mode
  injectDarkModeStyles();
  applyTheme(getSavedPreference());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncAll);
  } else {
    syncAll();
  }

  window.addEventListener('load', () => {
    syncAll();
    setTimeout(syncAll, 200);
  });

  // Watch for split navbar creation in split-nav-builder-setting.js
  const navObserver = new MutationObserver(() => {
    if (document.getElementById('split-top-nav-bar') && !document.getElementById(WRAPPER_ID)) {
      mountDarkModeControl();
      applyTheme(getSavedPreference());
    }
  });
  navObserver.observe(document.documentElement, { childList: true, subtree: true });

  if (mediaQuery) {
    const onSystemChange = () => {
      if (getSavedPreference() === 'system') {
        applyTheme('system');
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onSystemChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(onSystemChange);
    }
  }
})();
