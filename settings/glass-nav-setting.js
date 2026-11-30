// Rorabina Split Top & Bottom Frosted Glass Navbar Setting
(function applySplitGlassNavSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'rorabina-split-glass-nav-style';
  const TOP_BAR_ID = 'rorabina-top-glass-bar';
  const BOTTOM_BAR_ID = 'rorabina-bottom-glass-bar';

  const css = `
    /* Keep top edge flush with first section; reserve compact bottom space for the bottom bar */
    html,
    body {
      margin-top: 0 !important;
      padding-top: 0 !important;
    }

    body {
      padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;
    }

    html.rorabina-split-nav-ready section[class*="menu"] {
      display: none !important;
      height: 0 !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
    }

    /* Collapse any top spacer/margin/padding above the first content section (especially on About) */
    html.rorabina-split-nav-ready body > :first-child:not(#${TOP_BAR_ID}):not(#${BOTTOM_BAR_ID}),
    html.rorabina-split-nav-ready body > section:not([class*="menu"]):first-of-type,
    html.rorabina-split-nav-ready body > section:not([class*="menu"]):first-of-type > * {
      margin-top: 0 !important;
      padding-top: 0 !important;
    }

    /* Shared frosted glass pill styling (single layer, locked at horizontal center without slide transition) */
    .rorabina-glass-pill {
      position: fixed !important;
      left: 50% !important;
      right: auto !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 12px !important;
      min-height: 58px !important;
      padding: 8px 28px !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      backdrop-filter: blur(16px) saturate(150%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(150%) !important;
      border: 1px solid rgba(255, 255, 255, 0.32) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
      overflow: visible !important;
      transition: background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    .rorabina-glass-pill,
    .rorabina-glass-pill * {
      box-sizing: border-box !important;
    }

    /* 4.A: Top Glass Bar — Brand Logo & Name + Mobile App + More */
    #${TOP_BAR_ID} {
      top: calc(14px + env(safe-area-inset-top, 0px)) !important;
      bottom: auto !important;
      width: calc(100% - 24px) !important;
      max-width: 1640px !important;
    }

    #${TOP_BAR_ID} .rorabina-brand-group {
      display: inline-flex !important;
      align-items: center !important;
      gap: 12px !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
      text-decoration: none !important;
    }

    #${TOP_BAR_ID} .rorabina-brand-group img {
      max-width: none !important;
      border-radius: 6px !important;
      display: block !important;
      flex-shrink: 0 !important;
    }

    #${TOP_BAR_ID} .rorabina-brand-text {
      white-space: nowrap !important;
      display: inline-block !important;
    }

    #${TOP_BAR_ID} .rorabina-top-actions {
      display: inline-flex !important;
      align-items: center !important;
      gap: 10px !important;
      flex-shrink: 0 !important;
    }

    /* 4.B: Bottom Glass Bar — Menu Icons & Texts on Desktop, Icons Only on Android */
    #${BOTTOM_BAR_ID} {
      top: auto !important;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
      width: calc(100% - 24px) !important;
      max-width: 1640px !important;
      justify-content: center !important;
    }

    #${BOTTOM_BAR_ID} .rorabina-bottom-items {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-evenly !important;
      width: 100% !important;
      gap: 8px !important;
    }

    .rorabina-nav-btn {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 6px !important;
      padding: 8px 16px !important;
      min-height: 38px !important;
      border-radius: 999px !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
      text-decoration: none !important;
      cursor: pointer !important;
      pointer-events: auto !important;
      z-index: 2 !important;
      line-height: 1.2 !important;
      background: transparent !important;
      border: none !important;
      transition: background-color 0.2s ease !important;
    }

    .rorabina-nav-btn:hover {
      background: rgba(255, 255, 255, 0.14) !important;
    }

    .rorabina-nav-btn .rorabina-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 18px !important;
      line-height: 1 !important;
      flex-shrink: 0 !important;
    }

    /* Frosted Glass Dropdown flush/touching directly beneath "More" button */
    .rorabina-more-wrap {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
    }

    .rorabina-more-menu {
      display: none;
      position: absolute !important;
      top: calc(100% + 2px) !important;
      bottom: auto !important;
      right: 0 !important;
      left: auto !important;
      min-width: 210px !important;
      padding: 8px 6px !important;
      border-radius: 18px !important;
      background: rgba(255, 255, 255, 0.22) !important;
      background-color: rgba(255, 255, 255, 0.22) !important;
      backdrop-filter: blur(18px) saturate(165%) !important;
      -webkit-backdrop-filter: blur(18px) saturate(165%) !important;
      border: 1px solid rgba(255, 255, 255, 0.38) !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
      z-index: 1060 !important;
    }

    /* Seamless hover bridge directly touching the More button */
    .rorabina-more-menu::before {
      content: "" !important;
      position: absolute !important;
      top: -6px !important;
      left: 0 !important;
      right: 0 !important;
      height: 6px !important;
      background: transparent !important;
    }

    .rorabina-more-wrap.is-open .rorabina-more-menu {
      display: block !important;
    }

    .rorabina-more-menu a {
      display: block !important;
      padding: 8px 14px !important;
      border-radius: 12px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
      transition: background-color 0.2s ease !important;
    }

    .rorabina-more-menu a:hover {
      background: rgba(255, 255, 255, 0.22) !important;
    }

    /* Android / Narrow Screens (< 992px): Keep brand & Mobile App/More at top, icons-only on bottom bar, and reliable tap targets */
    @media (max-width: 991.98px) {
      #${TOP_BAR_ID} {
        width: calc(100% - 24px) !important;
        max-width: 460px !important;
        padding: 6px 12px !important;
      }

      #${BOTTOM_BAR_ID} {
        width: calc(100% - 24px) !important;
        max-width: 460px !important;
        padding: 6px 10px !important;
      }

      #${BOTTOM_BAR_ID} .rorabina-label {
        display: none !important;
      }

      #${BOTTOM_BAR_ID} .rorabina-nav-btn {
        min-width: 42px !important;
        min-height: 42px !important;
        padding: 8px !important;
      }

      #${BOTTOM_BAR_ID} .rorabina-nav-btn .rorabina-icon {
        font-size: 20px !important;
      }

      .rorabina-more-menu {
        right: 0 !important;
        max-width: calc(100vw - 24px) !important;
        max-height: 65vh !important;
        overflow-y: auto !important;
      }
    }
  `;

  function mountStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function cleanAboutTopEdge() {
    if (!window.location.pathname.endsWith('/about.html') && !window.location.pathname.endsWith('about.html')) return;
    const firstSection = Array.from(document.querySelectorAll('section')).find(
      (sec) => !sec.matches('[class*="menu"]') && !sec.classList.contains('display-7')
    );
    if (!firstSection) return;

    // Collapse any thin empty/spacer block or top margin right above the first section on About
    let prev = firstSection.previousElementSibling;
    while (prev) {
      if (prev.id !== TOP_BAR_ID && prev.id !== BOTTOM_BAR_ID && prev.tagName !== 'SCRIPT' && prev.tagName !== 'STYLE') {
        const rect = prev.getBoundingClientRect();
        if (rect.height < 60) {
          prev.style.setProperty('display', 'none', 'important');
        }
      }
      prev = prev.previousElementSibling;
    }
    firstSection.style.setProperty('margin-top', '0', 'important');
    firstSection.style.setProperty('padding-top', '0', 'important');
  }

  function applyLinkTypography(el, sampleStyle) {
    if (!el || !sampleStyle) return;
    el.style.setProperty('font-family', sampleStyle.fontFamily, 'important');
    el.style.setProperty('font-size', sampleStyle.fontSize, 'important');
    el.style.setProperty('font-weight', sampleStyle.fontWeight, 'important');
    el.style.setProperty('letter-spacing', sampleStyle.letterSpacing, 'important');
    el.style.setProperty('color', sampleStyle.color, 'important');
  }

  function extractIconHtml(linkEl) {
    const iconEl = linkEl.querySelector('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i');
    if (iconEl) {
      const clone = iconEl.cloneNode(true);
      clone.classList.add('rorabina-icon');
      return clone.outerHTML;
    }
    const text = (linkEl.textContent || '').trim();
    const firstChar = text.codePointAt(0);
    if (firstChar && firstChar > 0x2500) {
      return `<span class="rorabina-icon">${String.fromCodePoint(firstChar)}</span>`;
    }
    return '<span class="rorabina-icon">•</span>';
  }

  function getCleanLabel(linkEl) {
    const clone = linkEl.cloneNode(true);
    clone.querySelectorAll('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i, .caret, .dropdown-toggle::after').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function buildSplitGlassNavbars() {
    if (document.getElementById(TOP_BAR_ID) && document.getElementById(BOTTOM_BAR_ID)) {
      document.documentElement.classList.add('rorabina-split-nav-ready');
      cleanAboutTopEdge();
      return;
    }

    const sourceNav = document.querySelector('section[class*="menu"] .navbar, nav.navbar');
    if (!sourceNav) return;

    const sampleLink = sourceNav.querySelector('.nav-link');
    const sampleLinkStyle = sampleLink ? window.getComputedStyle(sampleLink) : null;
    const sampleBrand = sourceNav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');

    const brandImg = sampleBrand ? sampleBrand.querySelector('img') : null;
    const brandHref = (sampleBrand && sampleBrand.getAttribute('href')) || 'index.html';
    const brandName = 'Rorabina';

    let logoHeight = 0;
    let logoWidth = 0;
    if (brandImg) {
      const rect = brandImg.getBoundingClientRect();
      const attrHeight = parseFloat(brandImg.getAttribute('height') || '');
      const attrWidth = parseFloat(brandImg.getAttribute('width') || '');
      const compHeight = parseFloat(window.getComputedStyle(brandImg).height || '');
      const compWidth = parseFloat(window.getComputedStyle(brandImg).width || '');
      if (rect.height > 10) {
        logoHeight = Math.round(rect.height / 0.8);
      } else if (attrHeight > 10) {
        logoHeight = Math.round(attrHeight);
      } else if (compHeight > 10) {
        logoHeight = Math.round(compHeight);
      }
      if (rect.width > 10) {
        logoWidth = Math.round(rect.width / 0.8);
      } else if (attrWidth > 10) {
        logoWidth = Math.round(attrWidth);
      } else if (compWidth > 10) {
        logoWidth = Math.round(compWidth);
      }
    }

    const navItems = Array.from(sourceNav.querySelectorAll('.navbar-nav > .nav-item, .navbar-nav > li'));
    let mobileAppItem = null;
    const bottomItems = [];
    const moreLinks = [];

    navItems.forEach((item) => {
      const toggle = item.querySelector('.dropdown-toggle, [data-toggle="dropdown"], [data-bs-toggle="dropdown"]');
      const menuLinks = Array.from(item.querySelectorAll('.dropdown-menu a, .dropdown-item'));
      const mainLink = item.querySelector(':scope > a.nav-link, :scope > a');
      const label = getCleanLabel(toggle || mainLink || item).toLowerCase();

      if (menuLinks.length > 0 || label.includes('more')) {
        menuLinks.forEach((a) => {
          const text = getCleanLabel(a);
          const href = a.getAttribute('href');
          if (text && href) {
            moreLinks.push({ text, href });
          }
        });
        return;
      }

      if (!mainLink) return;
      const text = getCleanLabel(mainLink);
      const href = mainLink.getAttribute('href') || '#';
      const iconHtml = extractIconHtml(mainLink);

      if (label.includes('mobile app')) {
        mobileAppItem = { text, href, iconHtml };
      } else {
        bottomItems.push({ text, href, iconHtml });
      }
    });

    if (moreLinks.length === 0) {
      Array.from(sourceNav.querySelectorAll('.dropdown-menu a, .dropdown-item')).forEach((a) => {
        const text = getCleanLabel(a);
        const href = a.getAttribute('href');
        if (text && href) moreLinks.push({ text, href });
      });
    }

    const topBar = document.createElement('nav');
    topBar.id = TOP_BAR_ID;
    topBar.className = 'rorabina-glass-pill';
    topBar.setAttribute('aria-label', 'Primary Top Bar');
    if (sampleLinkStyle) {
      topBar.style.setProperty('font-family', sampleLinkStyle.fontFamily, 'important');
      topBar.style.setProperty('color', sampleLinkStyle.color, 'important');
    }

    const brandAnchor = document.createElement('a');
    brandAnchor.className = 'rorabina-brand-group';
    brandAnchor.href = brandHref;
    if (brandImg && brandImg.getAttribute('src')) {
      const imgClone = document.createElement('img');
      imgClone.src = brandImg.getAttribute('src');
      imgClone.alt = brandName;
      if (logoHeight > 0) imgClone.style.setProperty('height', `${logoHeight}px`, 'important');
      if (logoWidth > 0) {
        imgClone.style.setProperty('width', `${logoWidth}px`, 'important');
      } else {
        imgClone.style.setProperty('width', 'auto', 'important');
      }
      brandAnchor.appendChild(imgClone);
    }
    const nameSpan = document.createElement('span');
    nameSpan.className = 'rorabina-brand-text';
    nameSpan.textContent = brandName;
    applyLinkTypography(nameSpan, sampleLinkStyle);
    brandAnchor.appendChild(nameSpan);
    topBar.appendChild(brandAnchor);

    const topActions = document.createElement('div');
    topActions.className = 'rorabina-top-actions';

    if (mobileAppItem) {
      const appLink = document.createElement('a');
      appLink.className = 'rorabina-nav-btn';
      appLink.href = mobileAppItem.href;
      applyLinkTypography(appLink, sampleLinkStyle);
      appLink.innerHTML = `<span class="rorabina-label">${mobileAppItem.text}</span>`;
      topActions.appendChild(appLink);
    }

    const moreWrap = document.createElement('div');
    moreWrap.className = 'rorabina-more-wrap';

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'rorabina-nav-btn';
    moreBtn.setAttribute('aria-expanded', 'false');
    applyLinkTypography(moreBtn, sampleLinkStyle);
    moreBtn.innerHTML = `<span class="rorabina-label">More ▾</span>`;

    const dropdownPanel = document.createElement('div');
    dropdownPanel.className = 'rorabina-more-menu';

    const sampleDropdownItem = sourceNav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a');
    const sampleDropStyle = sampleDropdownItem ? window.getComputedStyle(sampleDropdownItem) : sampleLinkStyle;

    moreLinks.forEach((entry) => {
      const link = document.createElement('a');
      link.href = entry.href;
      link.textContent = entry.text;
      applyLinkTypography(link, sampleDropStyle);
      link.addEventListener('click', () => {
        moreWrap.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      });
      dropdownPanel.appendChild(link);
    });

    let closeTimer = null;
    const openDropdown = () => {
      clearTimeout(closeTimer);
      moreWrap.classList.add('is-open');
      moreBtn.setAttribute('aria-expanded', 'true');
    };
    const scheduleCloseDropdown = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        moreWrap.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }, 220);
    };

    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !moreWrap.classList.contains('is-open');
      moreWrap.classList.toggle('is-open', willOpen);
      moreBtn.setAttribute('aria-expanded', String(willOpen));
    });

    moreWrap.addEventListener('mouseenter', openDropdown);
    moreWrap.addEventListener('mouseleave', scheduleCloseDropdown);
    dropdownPanel.addEventListener('mouseenter', openDropdown);
    dropdownPanel.addEventListener('mouseleave', scheduleCloseDropdown);

    document.addEventListener('click', (e) => {
      if (!moreWrap.contains(e.target)) {
        moreWrap.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
    });

    moreWrap.appendChild(moreBtn);
    moreWrap.appendChild(dropdownPanel);
    topActions.appendChild(moreWrap);
    topBar.appendChild(topActions);

    const bottomBar = document.createElement('nav');
    bottomBar.id = BOTTOM_BAR_ID;
    bottomBar.className = 'rorabina-glass-pill';
    bottomBar.setAttribute('aria-label', 'Bottom Navigation Bar');
    if (sampleLinkStyle) {
      bottomBar.style.setProperty('font-family', sampleLinkStyle.fontFamily, 'important');
      bottomBar.style.setProperty('color', sampleLinkStyle.color, 'important');
    }

    const bottomList = document.createElement('div');
    bottomList.className = 'rorabina-bottom-items';

    bottomItems.forEach((item) => {
      const btn = document.createElement('a');
      btn.className = 'rorabina-nav-btn';
      btn.href = item.href;
      btn.setAttribute('aria-label', item.text);
      btn.setAttribute('title', item.text);
      applyLinkTypography(btn, sampleLinkStyle);
      btn.innerHTML = `${item.iconHtml}<span class="rorabina-label">${item.text}</span>`;

      if (item.text.toLowerCase().includes('back to top') || item.href === '#top') {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      bottomList.appendChild(btn);
    });

    bottomBar.appendChild(bottomList);

    document.body.appendChild(topBar);
    document.body.appendChild(bottomBar);
    document.documentElement.classList.add('rorabina-split-nav-ready');
    cleanAboutTopEdge();
  }

  mountStyle();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildSplitGlassNavbars);
  } else {
    buildSplitGlassNavbars();
  }

  window.addEventListener('load', buildSplitGlassNavbars);
})();