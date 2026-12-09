// Standalone Web Setting: Dark Mode Dialog, System Sync & Scoped Theme Overrides
(function applyDarkModeSetting() {
  const STORAGE_KEY = 'rorabina_dark_mode'; // 'on' | 'off' | 'system'
  const DARK_CLASS = 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const EXISTING_BTN_ID = 'split-dark-mode-btn';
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

  function isHeaderSection(sec) {
    if (!sec) return false;
    const id = (sec.id || '').toLowerCase();
    const cls = (sec.className || '').toString().toLowerCase();
    return id.startsWith('header') || cls.includes('header');
  }

  function markFullBgImageSections() {
    document.querySelectorAll('section, header, [class*="cid-"]').forEach((sec) => {
      if (sec.closest('#split-top-nav-bar, #split-bottom-nav-bar, #' + WRAPPER_ID)) return;

      if (isHeaderSection(sec)) {
        sec.setAttribute('data-rorabina-ignore-dark', 'true');
        return;
      }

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
      /* Base dark background & text */
      html.${DARK_CLASS} body {
        background-color: #000000 !important;
        color: #a6a99c !important;
      }

      /* Non-background-image sections and containers (excluding headers & nav/footer) */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container,
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container-fluid,
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) {
        background-color: #000000 !important;
      }

      /* Blocks with #0f172a backgrounds that should match #000000 page background */
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="features38"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="features38"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="features38"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="features38"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="features38"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features38"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .row,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .timeline-panel,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper {
        background-color: #000000 !important;
        background: #000000 !important;
      }

      /* Title 1 & 2 outside protected/header blocks */
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h1:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h2:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-1:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-2:not(.btn):not(.mbr-section-btn *) {
        color: #ffa600 !important;
      }

      /* General text outside or inside non-protected blocks (excluding buttons & headers) */
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) p:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) li:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) small:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) label:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-text:not(.btn):not(.mbr-section-btn *),
      html.${DARK_CLASS} :not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-7:not(.btn):not(.mbr-section-btn *) {
        color: #a6a99c !important;
      }

      /* Feature & Pricing cards (including carousel cards like features017, features04, features037, pricing02) */
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper {
        background-color: #0f172a !important;
        color: #a6a99c !important;
      }

      /* Card titles & pricing card titles (#ffa600) */
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-title,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-card-title,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-title,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h1,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h2,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h3,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h4,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h5,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-title,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-card-title,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-title,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h3,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h4,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box h5,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-title,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-title,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-title,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-title {
        color: #ffa600 !important;
      }

      /* Text & prices inside feature/pricing cards (#a6a99c) */
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-price,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .price-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} .embla:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} .carousel:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text {
        color: #a6a99c !important;
      }

      /* Dialog popover attached to existing #split-dark-mode-btn */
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

  function attachToExistingDarkIcon() {
    const topBar = document.getElementById('split-top-nav-bar');
    if (!topBar) return;

    const topRight = topBar.querySelector('.split-top-right');
    const existingBtn = document.getElementById(EXISTING_BTN_ID);
    if (!topRight || !existingBtn || document.getElementById(WRAPPER_ID)) return;

    const wrapper = document.createElement('div');
    wrapper.id = WRAPPER_ID;
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-flex';
    wrapper.style.alignItems = 'center';

    if (existingBtn.tagName === 'A' && (!existingBtn.getAttribute('href') || existingBtn.getAttribute('href') === '#')) {
      existingBtn.setAttribute('href', 'javascript:void(0)');
    }
    existingBtn.setAttribute('aria-expanded', 'false');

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

    const downloadWrapper = document.getElementById('split-download-wrapper');
    if (downloadWrapper && downloadWrapper.parentElement === topRight) {
      downloadWrapper.insertAdjacentElement('afterend', wrapper);
    } else if (existingBtn.parentElement === topRight) {
      topRight.insertBefore(wrapper, existingBtn);
    }

    wrapper.appendChild(existingBtn);
    wrapper.appendChild(dropdown);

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
        existingBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) {
        wrapper.classList.remove('is-open');
        existingBtn.setAttribute('aria-expanded', 'false');
      }
    });

    updateDialogSelectionUI(getSavedPreference());
  }

  function syncAll() {
    injectDarkModeStyles();
    markFullBgImageSections();
    attachToExistingDarkIcon();
    applyTheme(getSavedPreference());
  }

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

  const navObserver = new MutationObserver(() => {
    if (document.getElementById(EXISTING_BTN_ID) && !document.getElementById(WRAPPER_ID)) {
      attachToExistingDarkIcon();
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