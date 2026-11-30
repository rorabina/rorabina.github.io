// Rorabina Split Top & Bottom Frosted Glass Navbar + Page-End Color Match
(function applySplitGlassNavSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'rorabina-split-glass-nav-style';
  const TOP_BAR_ID = 'rorabina-top-glass-bar';
  const BOTTOM_BAR_ID = 'rorabina-bottom-glass-bar';

  const css = `
    /* Minimal top/bottom clearance without pushing an extra band at the top or covering Mobirise attribution */
    body {
      padding-top: calc(12px + env(safe-area-inset-top, 0px)) !important;
      padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px)) !important;
    }

    /* Hide original Mobirise navbar once split into Top (4.A) and Bottom (4.B) glass bars */
    html.rorabina-split-nav-ready section[class*="menu"] .navbar,
    html.rorabina-split-nav-ready nav.navbar:not(.rorabina-glass-pill) {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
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
      gap: 8px !important;
      min-height: 48px !important;
      padding: 6px 14px !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.05) !important;
      background-color: rgba(255, 255, 255, 0.05) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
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
      width: min(94vw, 1140px) !important;
    }

    #${TOP_BAR_ID} .rorabina-brand-group {
      display: inline-flex !important;
      align-items: center !important;
      gap: 10px !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
      text-decoration: none !important;
    }

    #${TOP_BAR_ID} .rorabina-brand-group img {
      height: 30px !important;
      width: auto !important;
      border-radius: 6px !important;
      display: block !important;
    }

    #${TOP_BAR_ID} .rorabina-brand-text {
      white-space: nowrap !important;
      font-weight: 600 !important;
    }

    #${TOP_BAR_ID} .rorabina-top-actions {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      flex-shrink: 0 !important;
    }

    /* 4.B: Bottom Glass Bar — Menu Icons & Texts on Desktop, Icons Only on Android */
    #${BOTTOM_BAR_ID} {
      top: auto !important;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
      width: min(94vw, 960px) !important;
      justify-content: center !important;
    }

    #${BOTTOM_BAR_ID} .rorabina-bottom-items {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-evenly !important;
      width: 100% !important;
      gap: 6px !important;
    }

    .rorabina-nav-btn {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 6px !important;
      padding: 8px 12px !important;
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
      background: rgba(255, 255, 255, 0.1) !important;
    }

    .rorabina-nav-btn .rorabina-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 18px !important;
      line-height: 1 !important;
      flex-shrink: 0 !important;
    }

    /* Clear Frosted Glass Dropdown for "More" (opens downward from top bar, with hover bridge so it stays open while reaching links) */
    .rorabina-more-wrap {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
    }

    .rorabina-more-menu {
      display: none;
      position: fixed !important;
      top: calc(70px + env(safe-area-inset-top, 0px)) !important;
      bottom: auto !important;
      right: max(12px, calc((100vw - min(94vw, 1140px)) / 2 + 12px)) !important;
      left: auto !important;
      min-width: 196px !important;
      padding: 8px 6px !important;
      border-radius: 18px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      backdrop-filter: blur(16px) saturate(150%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(150%) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      z-index: 1060 !important;
    }

    /* Invisible top hover bridge so moving pointer from "More" button into menu never closes it prematurely */
    .rorabina-more-menu::before {
      content: "" !important;
      position: fixed !important;
      top: calc(54px + env(safe-area-inset-top, 0px)) !important;
      right: max(12px, calc((100vw - min(94vw, 1140px)) / 2)) !important;
      width: 210px !important;
      height: 20px !important;
      background: transparent !important;
      pointer-events: auto !important;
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
      background: rgba(255, 255, 255, 0.14) !important;
    }

    /* Android / Narrow Screens (< 992px): Keep brand & Mobile App/More at top, icons-only on bottom bar, and reliable tap targets */
    @media (max-width: 991.98px) {
      #${TOP_BAR_ID} {
        width: calc(100vw - 24px) !important;
        max-width: 460px !important;
        padding: 6px 12px !important;
      }

      #${BOTTOM_BAR_ID} {
        width: calc(100vw - 24px) !important;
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
        right: 12px !important;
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

  function isOpaqueColor(color) {
    return Boolean(color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)');
  }

  // Match the Mobirise dynamic link block / bottom area to the last block's background color
  function matchBottomBandToLastSection() {
    const sections = Array.from(document.querySelectorAll('section, footer')).filter((el) => {
      if (el.closest('section[class*="menu"]')) return false;
      if (el.classList.contains('rorabina-glass-pill')) return false;
      const rect = el.getBoundingClientRect();
      return rect.height > 20;
    });
    const lastEl = sections[sections.length - 1];
    if (!lastEl) return;

    let bg = '';
    const candidates = [lastEl, ...Array.from(lastEl.querySelectorAll('*')).reverse()];
    for (const node of candidates) {
      const color = window.getComputedStyle(node).backgroundColor;
      if (isOpaqueColor(color)) {
        bg = color;
        break;
      }
    }

    if (!bg) {
      let curr = lastEl.parentElement;
      while (curr && curr !== document.documentElement) {
        const color = window.getComputedStyle(curr).backgroundColor;
        if (isOpaqueColor(color)) {
          bg = color;
          break;
        }
        curr = curr.parentElement;
      }
    }

    if (!bg) return;

    document.documentElement.style.setProperty('background-color', bg, 'important');
    document.body.style.setProperty('background-color', bg, 'important');

    // Also match the Mobirise attribution block / wrapper directly below the last section
    const attrLink = document.querySelector('a[href*="mobirise.com"]');
    if (attrLink) {
      let attrContainer = attrLink.parentElement;
      while (attrContainer && attrContainer !== document.body && attrContainer.offsetHeight < 220) {
        attrContainer.style.setProperty('background-color', bg, 'important');
        attrContainer = attrContainer.parentElement;
      }
    }
  }

  function copyMobiriseTypography(sourceNav, targetEl, fallbackSelector) {
    const sample =
      sourceNav.querySelector(fallbackSelector) ||
      sourceNav.querySelector('.nav-link') ||
      sourceNav.querySelector('.navbar-brand') ||
      sourceNav;
    if (!sample) return;

    const cs = window.getComputedStyle(sample);
    if (cs.fontFamily) targetEl.style.fontFamily = cs.fontFamily;
    if (cs.fontWeight) targetEl.style.fontWeight = cs.fontWeight;
    if (cs.letterSpacing) targetEl.style.letterSpacing = cs.letterSpacing;
    if (cs.color) targetEl.style.color = cs.color;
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

  // Build Top Glass Bar (4.A) and Bottom Glass Bar (4.B) while preserving Mobirise font styling & colors
  function buildSplitGlassNavbars() {
    if (document.getElementById(TOP_BAR_ID) && document.getElementById(BOTTOM_BAR_ID)) {
      document.documentElement.classList.add('rorabina-split-nav-ready');
      return;
    }

    const sourceNav = document.querySelector('section[class*="menu"] .navbar, nav.navbar');
    if (!sourceNav) return;

    const sampleLink = sourceNav.querySelector('.nav-link');
    const sampleLinkStyle = sampleLink ? window.getComputedStyle(sampleLink) : null;
    const sampleBrand = sourceNav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const sampleBrandStyle = sampleBrand ? window.getComputedStyle(sampleBrand) : null;

    const brandImg = sampleBrand ? sampleBrand.querySelector('img') : null;
    const brandHref = (sampleBrand && sampleBrand.getAttribute('href')) || 'index.html';
    const brandName = 'Rorabina';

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

    // Create Top Bar (4.A)
    const topBar = document.createElement('nav');
    topBar.id = TOP_BAR_ID;
    topBar.className = 'rorabina-glass-pill';
    topBar.setAttribute('aria-label', 'Primary Top Bar');
    copyMobiriseTypography(sourceNav, topBar, '.nav-link');

    const brandAnchor = document.createElement('a');
    brandAnchor.className = 'rorabina-brand-group';
    brandAnchor.href = brandHref;
    if (sampleBrandStyle) {
      brandAnchor.style.fontFamily = sampleBrandStyle.fontFamily;
      brandAnchor.style.fontSize = sampleBrandStyle.fontSize;
      brandAnchor.style.fontWeight = sampleBrandStyle.fontWeight;
      brandAnchor.style.color = sampleBrandStyle.color;
    }
    if (brandImg && brandImg.getAttribute('src')) {
      const imgClone = document.createElement('img');
      imgClone.src = brandImg.getAttribute('src');
      imgClone.alt = brandName;
      brandAnchor.appendChild(imgClone);
    }
    const nameSpan = document.createElement('span');
    nameSpan.className = 'rorabina-brand-text';
    nameSpan.textContent = brandName;
    brandAnchor.appendChild(nameSpan);
    topBar.appendChild(brandAnchor);

    const topActions = document.createElement('div');
    topActions.className = 'rorabina-top-actions';

    if (mobileAppItem) {
      const appLink = document.createElement('a');
      appLink.className = 'rorabina-nav-btn';
      appLink.href = mobileAppItem.href;
      if (sampleLinkStyle) {
        appLink.style.fontFamily = sampleLinkStyle.fontFamily;
        appLink.style.fontSize = sampleLinkStyle.fontSize;
        appLink.style.fontWeight = sampleLinkStyle.fontWeight;
        appLink.style.color = sampleLinkStyle.color;
      }
      appLink.innerHTML = `<span class="rorabina-label">${mobileAppItem.text}</span>`;
      topActions.appendChild(appLink);
    }

    const moreWrap = document.createElement('div');
    moreWrap.className = 'rorabina-more-wrap';

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'rorabina-nav-btn';
    moreBtn.setAttribute('aria-expanded', 'false');
    if (sampleLinkStyle) {
      moreBtn.style.fontFamily = sampleLinkStyle.fontFamily;
      moreBtn.style.fontSize = sampleLinkStyle.fontSize;
      moreBtn.style.fontWeight = sampleLinkStyle.fontWeight;
      moreBtn.style.color = sampleLinkStyle.color;
    }
    moreBtn.innerHTML = `<span class="rorabina-label">More ▾</span>`;

    const dropdownPanel = document.createElement('div');
    dropdownPanel.className = 'rorabina-more-menu';

    const sampleDropdownItem = sourceNav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a');
    const sampleDropStyle = sampleDropdownItem ? window.getComputedStyle(sampleDropdownItem) : sampleLinkStyle;

    moreLinks.forEach((entry) => {
      const link = document.createElement('a');
      link.href = entry.href;
      link.textContent = entry.text;
      if (sampleDropStyle) {
        link.style.fontFamily = sampleDropStyle.fontFamily;
        link.style.fontSize = sampleDropStyle.fontSize;
        link.style.fontWeight = sampleDropStyle.fontWeight;
        link.style.color = sampleDropStyle.color;
      }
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

    // Create Bottom Bar (4.B)
    const bottomBar = document.createElement('nav');
    bottomBar.id = BOTTOM_BAR_ID;
    bottomBar.className = 'rorabina-glass-pill';
    bottomBar.setAttribute('aria-label', 'Bottom Navigation Bar');
    copyMobiriseTypography(sourceNav, bottomBar, '.nav-link');

    const bottomList = document.createElement('div');
    bottomList.className = 'rorabina-bottom-items';

    bottomItems.forEach((item) => {
      const btn = document.createElement('a');
      btn.className = 'rorabina-nav-btn';
      btn.href = item.href;
      btn.setAttribute('aria-label', item.text);
      btn.setAttribute('title', item.text);
      if (sampleLinkStyle) {
        btn.style.fontFamily = sampleLinkStyle.fontFamily;
        btn.style.fontSize = sampleLinkStyle.fontSize;
        btn.style.fontWeight = sampleLinkStyle.fontWeight;
        btn.style.color = sampleLinkStyle.color;
      }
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
  }

  function init() {
    mountStyle();
    buildSplitGlassNavbars();
    matchBottomBandToLastSection();
  }

  mountStyle();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('load', () => {
    init();
    setTimeout(matchBottomBandToLastSection, 150);
  });
})();