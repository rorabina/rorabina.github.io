// Standalone Web Setting: Split Top & Bottom Frosted Glass Navbar with Click Dropdown
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';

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
      border-radius: 999px !important;
      background: transparent !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16) !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    .glass-nav-pill:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    .glass-nav-pill::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.025) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      z-index: -1 !important;
      pointer-events: none !important;
      transition: background-color 0.25s ease !important;
    }

    .glass-nav-pill:hover::before {
      background: rgba(255, 255, 255, 0.05) !important;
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
      top: 14px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
    }

    #${TOP_BAR_ID} .split-brand-group {
      display: inline-flex !important;
      align-items: center !important;
      gap: 12px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
    }

    #${TOP_BAR_ID} .split-brand-group img {
      display: block !important;
      border-radius: 0 !important;
      flex-shrink: 0 !important;
    }

    #${TOP_BAR_ID} .split-brand-text {
      font-weight: 700 !important;
    }

    #${TOP_BAR_ID} .split-brand-text,
    #${TOP_BAR_ID} .split-top-right {
      display: inline-flex !important;
      align-items: center !important;
      gap: 10px !important;
      white-space: nowrap !important;
    }

    #${BOTTOM_BAR_ID} {
      position: fixed !important;
      bottom: 14px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      width: 100% !important;
      min-width: 0 !important;
      gap: 6px !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav > a.split-nav-item,
    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper {
      flex: 0 0 auto !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    #${BOTTOM_BAR_ID} .split-bottom-nav > .split-more-wrapper > button.split-nav-item {
      width: auto !important;
    }

    .split-nav-item {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      padding: 8px 10px !important;
      border-radius: 999px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
      background: transparent !important;
      border: none !important;
      cursor: pointer !important;
      touch-action: manipulation !important;
      -webkit-tap-highlight-color: transparent !important;
    }

    .split-nav-item .split-item-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      line-height: 1 !important;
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
      pointer-events: none !important;
    }

    #split-download-toggle-btn.has-update .split-update-badge {
      display: inline-flex !important;
    }

    .split-mobirise-burger {
      display: inline-flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 5px !important;
      flex-shrink: 0 !important;
    }

    .split-mobirise-burger span {
      display: block !important;
      border-radius: 999px !important;
      background-color: currentColor !important;
      opacity: 1 !important;
      transform: translateZ(0) !important;
    }

    .glass-nav-pill .dropdown-menu,
    .glass-nav-pill .nav-item.dropdown .dropdown-menu,
    .glass-nav-pill ul ul,
    .split-more-dropdown,
    .split-download-dropdown {
      padding: 12px 16px !important;
      border-radius: 20px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      background-color: rgba(255, 255, 255, 0.04) !important;
      backdrop-filter: blur(16px) saturate(145%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
      border: 1px solid rgba(255, 255, 255, 0.24) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.20) !important;
      z-index: 1060 !important;
    }

    .split-more-wrapper,
    .split-download-wrapper {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
    }

    .split-more-dropdown {
      display: none;
      position: absolute !important;
      bottom: calc(100% + 22px) !important;
      top: auto !important;
      margin-top: 0 !important;
      right: 0 !important;
      left: auto !important;
      min-width: 190px !important;
      max-width: calc(100vw - 24px) !important;
    }

    .split-more-wrapper.is-open .split-more-dropdown {
      display: block !important;
    }

    .split-download-dropdown {
      display: none;
      position: absolute !important;
      top: calc(100% + 28px) !important;
      margin-top: 0 !important;
      right: 0 !important;
      left: auto !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: calc(100vw - 24px) !important;
      box-sizing: border-box !important;
      white-space: normal !important;
      overflow-wrap: break-word !important;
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
      max-width: calc(100vw - 24px) !important;
    }

    .split-download-wrapper.is-open .split-download-dropdown {
      display: block !important;
    }

    .glass-nav-pill .dropdown-menu .dropdown-item,
    .glass-nav-pill .dropdown-menu a,
    .split-more-dropdown a {
      display: block !important;
      border-radius: 12px !important;
      padding: 8px 14px !important;
      text-decoration: none !important;
      background: transparent !important;
      transition: background-color 0.2s ease, color 0.2s ease !important;
    }

    .glass-nav-pill .dropdown-menu .dropdown-item:hover,
    .glass-nav-pill .dropdown-menu a:hover,
    .split-more-dropdown a:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }
  `;
  document.head.appendChild(style);

  function extractIcon(el) {
    const icon = el.querySelector('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i');
    if (icon) {
      const clone = icon.cloneNode(true);
      clone.classList.add('split-item-icon');
      return clone.outerHTML;
    }
    const text = (el.textContent || '').trim();
    const firstCode = text.codePointAt(0);
    if (firstCode && firstCode > 0x2500) {
      return `<span class="split-item-icon">${String.fromCodePoint(firstCode)}</span>`;
    }
    return '<span class="split-item-icon">•</span>';
  }

  function cleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function isBlackOrDefaultColor(color) {
    if (!color) return true;
    const normalized = color.replace(/\s+/g, '').toLowerCase();
    return normalized === 'rgb(0,0,0)' || normalized === 'rgba(0,0,0,1)' || normalized === '#000' || normalized === '#000000';
  }

  function copyTypography(source, target, fallbackSource) {
    if (!target) return;
    const primaryCs = source ? window.getComputedStyle(source) : null;
    const fallbackCs = fallbackSource ? window.getComputedStyle(fallbackSource) : null;
    const isBrandText = Boolean(target.classList?.contains('split-brand-text'));
    const props = [
      ['fontFamily', primaryCs?.fontFamily || fallbackCs?.fontFamily],
      ['fontSize', primaryCs?.fontSize || fallbackCs?.fontSize],
      ['fontWeight', isBrandText ? '700' : (primaryCs?.fontWeight || fallbackCs?.fontWeight)],
      ['fontStyle', primaryCs?.fontStyle || fallbackCs?.fontStyle],
      ['letterSpacing', primaryCs?.letterSpacing || fallbackCs?.letterSpacing],
      ['textTransform', primaryCs?.textTransform || fallbackCs?.textTransform],
      ['color', primaryCs && !isBlackOrDefaultColor(primaryCs.color) ? primaryCs.color : fallbackCs?.color || primaryCs?.color]
    ];
    props.forEach(([cssProp, val]) => {
      if (val) {
        const kebab = cssProp.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        target.style.setProperty(kebab, val, 'important');
      }
    });
  }

  function syncAllNavTypography() {
    const nav = document.querySelector('nav.navbar');
    if (!nav) return;
    const brandEl = nav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);

    if (topBar) {
      const brandGroup = topBar.querySelector('.split-brand-group');
      const brandLabel = topBar.querySelector('.split-brand-text');
      if (brandGroup) copyTypography(brandTextSource, brandGroup, sampleLink);
      if (brandLabel) {
        copyTypography(sampleLink, brandLabel, brandTextSource);
        brandLabel.style.setProperty('font-weight', '700', 'important');
      }
      topBar.querySelectorAll('.split-nav-item').forEach((itemEl) => {
        copyTypography(sampleLink, itemEl, brandTextSource);
      });
      const downloadDropdown = topBar.querySelector('#split-download-dropdown');
      if (downloadDropdown) {
        copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
      }
    }

    if (bottomBar) {
      bottomBar.querySelectorAll('.split-nav-item').forEach((linkEl) => {
        copyTypography(sampleLink, linkEl, brandTextSource);
      });
      bottomBar.querySelectorAll('.split-more-dropdown a').forEach((linkEl) => {
        copyTypography(sampleDropItem, linkEl, sampleLink);
      });
    }
  }

  function positionDropdownBelowTopBar(wrapperEl, dropdownEl) {
    const topBar = document.getElementById(TOP_BAR_ID);
    if (!topBar || !wrapperEl || !dropdownEl) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const topBarRect = topBar.getBoundingClientRect();
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const offsetPx = Math.round((topBarRect.bottom - wrapperRect.top) / zoom) + 10;
    if (offsetPx > 0) {
      dropdownEl.style.setProperty('top', `${offsetPx}px`, 'important');
    }
    dropdownEl.style.setProperty('right', '0px', 'important');
    dropdownEl.style.setProperty('left', 'auto', 'important');
    dropdownEl.style.setProperty('transform', 'none', 'important');
    dropdownEl.style.setProperty('visibility', 'visible', 'important');
  }

  function positionDropdownAboveBottomBar(wrapperEl, dropdownEl) {
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!wrapperEl || !dropdownEl) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
    const wrapRect = wrapperEl.getBoundingClientRect();
    const bottomRect = bottomBar ? bottomBar.getBoundingClientRect() : wrapRect;
    const offsetPx = Math.max(10, Math.round((wrapRect.bottom - bottomRect.top) / zoom) + 10);
    dropdownEl.style.setProperty('bottom', `${offsetPx}px`, 'important');
    dropdownEl.style.setProperty('top', 'auto', 'important');
    dropdownEl.style.setProperty('right', '0px', 'important');
    dropdownEl.style.setProperty('left', 'auto', 'important');
    dropdownEl.style.setProperty('transform', 'none', 'important');
    dropdownEl.style.setProperty('visibility', 'visible', 'important');
  }

  window.positionSplitDownloadDropdown = function positionSplitDownloadDropdown() {
    const wrapper = document.getElementById('split-download-wrapper');
    const dropdown = document.getElementById('split-download-dropdown');
    if (wrapper && dropdown && wrapper.classList.contains('is-open')) {
      positionDropdownBelowTopBar(wrapper, dropdown);
    }
  };

  function renderFallbackChoice(dropdownEl) {
    if (!dropdownEl) return;
    if (localStorage.getItem('pwa_fully_cached') === 'true') {
      dropdownEl.classList.add('is-ready-compact');
      dropdownEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px;font:inherit;color:inherit"><div style="font-weight:700">Ready for offline use!</div></div>`;
      return;
    }
    dropdownEl.classList.remove('is-ready-compact');
    dropdownEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;font:inherit;color:inherit"><div style="font-weight:700">Download for Offline Use?</div><div style="font-size:.88em;line-height:1.35;opacity:.95">Offline bundle size.</div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px"><button type="button" class="split-dl-no" style="border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.12);color:inherit;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">No</button><button type="button" class="split-dl-yes" style="border:none;background:#3b82f6;color:#fff;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">Yes</button></div></div>`;
    dropdownEl.querySelector('.split-dl-no')?.addEventListener('click', () => {
      document.getElementById('split-download-wrapper')?.classList.remove('is-open');
      document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
    });
    dropdownEl.querySelector('.split-dl-yes')?.addEventListener('click', () => {
      localStorage.setItem('pwa_offline_opt_in', 'yes');
      window.rorabinaOfflineDialog?.onOpen?.();
      window.positionSplitDownloadDropdown?.();
    });
  }

  function styleNavbarPill() {
    if (document.getElementById(TOP_BAR_ID) && document.getElementById(BOTTOM_BAR_ID)) {
      document.documentElement.classList.add('split-nav-ready');
      syncAllNavTypography();
      window.splitNavSizeSync?.();
      window.rorabinaOfflineDialog?.bindHost?.();
      window.positionSplitDownloadDropdown?.();
      return;
    }

    const nav = document.querySelector('nav.navbar');
    if (!nav) return;

    const brandEl = nav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const brandImg = brandEl ? brandEl.querySelector('img') : null;
    const brandHref = (brandEl && brandEl.getAttribute('href')) || 'index.html';
    const brandName = 'Rorabina';
    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;

    let mobileApp = null;
    let offlineTrigger = null;
    let darkModeItem = null;
    const bottomItems = [];
    const moreItems = [];

    nav.querySelectorAll('.navbar-nav > .nav-item, .navbar-nav > li').forEach((li) => {
      const dropLinks = Array.from(li.querySelectorAll('.dropdown-menu a, .dropdown-item'));
      const mainLink = li.querySelector(':scope > a.nav-link, :scope > a, :scope > button');
      const label = cleanText(mainLink || li).toLowerCase();

      if (dropLinks.length > 0 || label.includes('more')) {
        dropLinks.forEach((a) => {
          const text = cleanText(a);
          const href = a.getAttribute('href');
          if (text && href) moreItems.push({ text, href, sourceEl: a });
        });
        return;
      }

      if (!mainLink) return;
      const item = {
        text: cleanText(mainLink),
        href: mainLink.getAttribute('href') || '#',
        iconHtml: extractIcon(mainLink),
        sourceEl: mainLink
      };

      if (label.includes('mobile app')) {
        mobileApp = item;
      } else if (label.includes('save offline') || label.includes('offline')) {
        offlineTrigger = item;
      } else if (label.includes('dark mode')) {
        darkModeItem = item;
      } else {
        bottomItems.push(item);
      }
    });

    const topBar = document.createElement('nav');
    topBar.id = TOP_BAR_ID;
    topBar.className = 'glass-nav-pill split-nav-pill';

    const brandGroup = document.createElement('a');
    brandGroup.className = 'split-brand-group';
    brandGroup.href = brandHref;
    copyTypography(brandTextSource, brandGroup, sampleLink);

    if (brandImg && brandImg.getAttribute('src')) {
      const imgClone = document.createElement('img');
      imgClone.src = brandImg.getAttribute('src');
      imgClone.alt = brandName;
      brandGroup.appendChild(imgClone);
    }

    const brandLabel = document.createElement('span');
    brandLabel.className = 'split-brand-text';
    brandLabel.textContent = brandName;
    copyTypography(sampleLink, brandLabel, brandTextSource);
    brandLabel.style.setProperty('font-weight', '700', 'important');
    brandGroup.appendChild(brandLabel);
    topBar.appendChild(brandGroup);

    const topRight = document.createElement('div');
    topRight.className = 'split-top-right';

    if (mobileApp) {
      const appBtn = document.createElement('a');
      appBtn.className = 'split-nav-item';
      appBtn.href = mobileApp.href;
      copyTypography(mobileApp.sourceEl, appBtn, sampleLink);
      appBtn.innerHTML = `<span class="split-item-text">${mobileApp.text}</span>`;
      topRight.appendChild(appBtn);
    }

    const downloadWrapper = document.createElement('div');
    downloadWrapper.className = 'split-download-wrapper';
    downloadWrapper.id = 'split-download-wrapper';

    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.id = 'split-download-toggle-btn';
    downloadBtn.className = 'split-nav-item';
    downloadBtn.setAttribute('aria-label', offlineTrigger?.text || 'Save Offline');
    downloadBtn.setAttribute('title', offlineTrigger?.text || 'Save Offline');
    downloadBtn.setAttribute('aria-expanded', 'false');
    copyTypography(offlineTrigger?.sourceEl || sampleLink, downloadBtn, sampleLink);
    downloadBtn.innerHTML = `${offlineTrigger?.iconHtml || '<span class="split-item-icon">⬇</span>'}<span class="split-update-badge" aria-hidden="true">1</span>`;

    const downloadDropdown = document.createElement('div');
    downloadDropdown.id = 'split-download-dropdown';
    downloadDropdown.className = 'split-download-dropdown';
    copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
    renderFallbackChoice(downloadDropdown);

    downloadBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !downloadWrapper.classList.contains('is-open');
      const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
      if (openMoreWrapper) {
        openMoreWrapper.classList.remove('is-open');
        openMoreWrapper.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
      }
      downloadWrapper.classList.toggle('is-open', willOpen);
      downloadBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        if (!downloadDropdown.innerHTML.trim()) renderFallbackChoice(downloadDropdown);
        window.rorabinaOfflineDialog?.onOpen?.();
        positionDropdownBelowTopBar(downloadWrapper, downloadDropdown);
      }
    });

    downloadWrapper.appendChild(downloadBtn);
    downloadWrapper.appendChild(downloadDropdown);
    topRight.appendChild(downloadWrapper);

    if (darkModeItem) {
      const darkBtn = document.createElement(darkModeItem.sourceEl?.tagName === 'BUTTON' ? 'button' : 'a');
      darkBtn.id = 'split-dark-mode-btn';
      darkBtn.className = 'split-nav-item';
      if (darkBtn.tagName === 'BUTTON') {
        darkBtn.type = 'button';
      } else {
        darkBtn.href = darkModeItem.href;
      }
      const darkLabel = darkModeItem.text || 'Dark Mode';
      darkBtn.setAttribute('aria-label', darkLabel);
      darkBtn.setAttribute('title', darkLabel);
      copyTypography(darkModeItem.sourceEl, darkBtn, sampleLink);
      darkBtn.innerHTML = darkModeItem.iconHtml;
      darkBtn.addEventListener('click', (e) => {
        if (darkModeItem.sourceEl && darkModeItem.sourceEl !== darkBtn) {
          if (darkBtn.tagName === 'A' && (!darkModeItem.href || darkModeItem.href === '#')) {
            e.preventDefault();
          }
          darkModeItem.sourceEl.click();
        }
      });
      topRight.appendChild(darkBtn);
    }

    topBar.appendChild(topRight);

    const bottomBar = document.createElement('nav');
    bottomBar.id = BOTTOM_BAR_ID;
    bottomBar.className = 'glass-nav-pill split-nav-pill';

    const bottomRow = document.createElement('div');
    bottomRow.className = 'split-bottom-nav';

    bottomItems.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'split-nav-item';
      link.href = item.href;
      link.setAttribute('aria-label', item.text);
      link.setAttribute('title', item.text);
      copyTypography(item.sourceEl, link, sampleLink);
      link.innerHTML = `${item.iconHtml}<span class="split-item-text">${item.text}</span>`;
      bottomRow.appendChild(link);
    });

    const moreWrapper = document.createElement('div');
    moreWrapper.className = 'split-more-wrapper';

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'split-nav-item';
    moreBtn.setAttribute('aria-label', 'More menu');
    moreBtn.setAttribute('title', 'More');
    moreBtn.setAttribute('aria-expanded', 'false');
    copyTypography(sampleLink, moreBtn, brandTextSource);
    moreBtn.innerHTML = `<span class="split-mobirise-burger" aria-hidden="true"><span></span><span></span><span></span></span><span class="split-item-text">More</span>`;

    const moreDropdown = document.createElement('div');
    moreDropdown.className = 'split-more-dropdown';
    moreItems.forEach((m) => {
      const link = document.createElement('a');
      link.href = m.href;
      link.textContent = m.text;
      copyTypography(m.sourceEl, link, sampleDropItem);
      link.addEventListener('click', () => {
        moreWrapper.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      });
      moreDropdown.appendChild(link);
    });

    const toggleMore = (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadWrapper.classList.remove('is-open');
      downloadBtn.setAttribute('aria-expanded', 'false');
      const isOpen = moreWrapper.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        positionDropdownAboveBottomBar(moreWrapper, moreDropdown);
      }
    };

    moreBtn.addEventListener('click', toggleMore);

    document.addEventListener('click', (e) => {
      if (!moreWrapper.contains(e.target)) {
        moreWrapper.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
      if (!downloadWrapper.contains(e.target)) {
        downloadWrapper.classList.remove('is-open');
        downloadBtn.setAttribute('aria-expanded', 'false');
      }
    });

    moreWrapper.appendChild(moreBtn);
    moreWrapper.appendChild(moreDropdown);
    bottomRow.appendChild(moreWrapper);

    bottomBar.appendChild(bottomRow);

    document.body.appendChild(topBar);
    document.body.appendChild(bottomBar);
    document.documentElement.classList.add('split-nav-ready');
    syncAllNavTypography();
    window.splitNavSizeSync?.();
    window.rorabinaOfflineDialog?.bindHost?.();
    window.positionSplitDownloadDropdown?.();
  }

  function resyncNavOnViewportChange() {
    styleNavbarPill();
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
    const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
    if (openMoreWrapper) {
      const openMoreDropdown = openMoreWrapper.querySelector('.split-more-dropdown');
      if (openMoreDropdown) positionDropdownAboveBottomBar(openMoreWrapper, openMoreDropdown);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resyncNavOnViewportChange);
  } else {
    resyncNavOnViewportChange();
  }
  window.addEventListener('load', () => {
    resyncNavOnViewportChange();
    setTimeout(syncAllNavTypography, 180);
  });
  window.addEventListener('resize', () => {
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
    const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
    if (openMoreWrapper) {
      const openMoreDropdown = openMoreWrapper.querySelector('.split-more-dropdown');
      if (openMoreDropdown) positionDropdownAboveBottomBar(openMoreWrapper, openMoreDropdown);
    }
    setTimeout(syncAllNavTypography, 120);
  });
  window.addEventListener('orientationchange', () => {
    syncAllNavTypography();
    setTimeout(() => {
      window.splitNavSizeSync?.();
      syncAllNavTypography();
      window.positionSplitDownloadDropdown?.();
      const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
      if (openMoreWrapper) {
        const openMoreDropdown = openMoreWrapper.querySelector('.split-more-dropdown');
        if (openMoreDropdown) positionDropdownAboveBottomBar(openMoreWrapper, openMoreDropdown);
      }
    }, 180);
  });
  window.addEventListener('pageshow', () => {
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
  });
})();