// Standalone Web Setting: Split Top & Bottom Frosted Glass Navbar with Hover-Bridged Dropdown
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const TOP_PILL_ID = 'glass-top-nav-pill';
  const BOTTOM_PILL_ID = 'glass-bottom-nav-pill';

  const style = document.createElement('style');
  style.id = 'glass-nav-setting-styles';
  style.textContent = `
    /* Keep the outer full-width Mobirise header/nav completely invisible even on hover */
    section[class*="menu"],
    header,
    nav.navbar:not(.glass-split-pill),
    nav.navbar:not(.glass-split-pill):hover,
    nav.navbar:not(.glass-split-pill).scrolled,
    nav.navbar:not(.glass-split-pill).opened {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    html.glass-split-ready section[class*="menu"] .navbar {
      display: none !important;
    }

    /* Pill container with uniform borderline across straight sides and rounded left/right corners */
    .glass-nav-pill {
      position: relative !important;
      overflow: visible !important;
      border-radius: 999px !important;
      background: transparent !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1.5px solid rgba(255, 255, 255, 0.36) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16) !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    .glass-nav-pill:hover {
      border-color: rgba(255, 255, 255, 0.48) !important;
    }

    /* High-transparency frosted glass on ::before so background text shows through in soft blur */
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

    /* Keep inner link wrappers transparent so there's no double-box inside the pill */
    .glass-nav-pill .navbar-collapse,
    .glass-nav-pill .navbar-nav {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
    }

    /* Split Top Pill: Branding logo + branding text + Mobile App + More */
    #${TOP_PILL_ID} {
      position: fixed !important;
      top: 12px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      padding: 6px 20px !important;
    }

    #${TOP_PILL_ID} .glass-brand-group {
      display: inline-flex !important;
      align-items: center !important;
      gap: 10px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
    }

    /* Keep brand logo strictly circular even if replaced with a square logo */
    #${TOP_PILL_ID} .glass-brand-group img {
      display: block !important;
      aspect-ratio: 1 / 1 !important;
      object-fit: cover !important;
      border-radius: 50% !important;
      max-width: none !important;
      flex-shrink: 0 !important;
    }

    #${TOP_PILL_ID} .glass-brand-text {
      display: inline-block !important;
      white-space: nowrap !important;
    }

    #${TOP_PILL_ID} .glass-top-right {
      display: inline-flex !important;
      align-items: center !important;
      gap: 8px !important;
    }

    /* Split Bottom Pill: Menu icons + texts on Windows/desktop */
    #${BOTTOM_PILL_ID} {
      position: fixed !important;
      bottom: 12px !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      z-index: 1030 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 6px 20px !important;
    }

    #${BOTTOM_PILL_ID} .glass-bottom-nav {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-evenly !important;
      width: 100% !important;
      gap: 8px !important;
    }

    .glass-nav-item {
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 6px !important;
      padding: 6px 12px !important;
      border-radius: 999px !important;
      text-decoration: none !important;
      white-space: nowrap !important;
      background: transparent !important;
      border: none !important;
      cursor: pointer !important;
      touch-action: manipulation !important;
      -webkit-tap-highlight-color: transparent !important;
    }

    .glass-nav-item .glass-item-icon {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      line-height: 1 !important;
    }

    /* Mobirise-style mobile hamburger toggle icon */
    .glass-mobirise-burger {
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 5px;
      width: 24px;
      height: 20px;
    }

    .glass-mobirise-burger span {
      display: block;
      width: 22px;
      height: 2px;
      border-radius: 2px;
      background-color: currentColor;
    }

    /* Matching high-transparency frosted glass with even borderline for dropdown menus */
    .glass-nav-pill .dropdown-menu,
    .glass-nav-pill .nav-item.dropdown .dropdown-menu,
    .glass-nav-pill ul ul,
    .glass-more-dropdown {
      margin-top: 0 !important;
      top: 100% !important;
      right: 0 !important;
      left: auto !important;
      padding: 8px !important;
      border-radius: 20px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      background-color: rgba(255, 255, 255, 0.04) !important;
      backdrop-filter: blur(16px) saturate(145%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
      border: 1.5px solid rgba(255, 255, 255, 0.36) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.20) !important;
      z-index: 1060 !important;
    }

    /* Invisible hover bridge above the dropdown so moving the cursor downward never closes the menu */
    .glass-nav-pill .dropdown-menu::before,
    .glass-nav-pill ul ul::before,
    .glass-more-dropdown::before {
      content: "" !important;
      position: absolute !important;
      top: -14px !important;
      left: 0 !important;
      right: 0 !important;
      height: 14px !important;
      background: transparent !important;
    }

    .glass-more-dropdown {
      display: none;
      position: absolute !important;
      min-width: 190px !important;
    }

    .glass-more-wrapper.is-open .glass-more-dropdown {
      display: block !important;
    }

    /* Individual dropdown link hover highlight */
    .glass-nav-pill .dropdown-menu .dropdown-item,
    .glass-nav-pill .dropdown-menu a,
    .glass-more-dropdown a {
      display: block !important;
      border-radius: 12px !important;
      padding: 8px 14px !important;
      text-decoration: none !important;
      background: transparent !important;
      transition: background-color 0.2s ease, color 0.2s ease !important;
    }

    .glass-nav-pill .dropdown-menu .dropdown-item:hover,
    .glass-nav-pill .dropdown-menu a:hover,
    .glass-more-dropdown a:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }

    /* Android / Narrow Screens: Larger circular logo without thickening bar, Mobirise burger icon, single-tap open, larger bottom icons */
    @media (max-width: 991.98px) {
      #${TOP_PILL_ID},
      #${BOTTOM_PILL_ID} {
        width: calc(100% - 24px) !important;
        max-width: none !important;
        min-height: 66px !important;
        padding: 10px 18px !important;
      }

      #${TOP_PILL_ID} .glass-brand-group img {
        width: 54px !important;
        height: 54px !important;
        margin-top: -4px !important;
        margin-bottom: -4px !important;
      }

      #${TOP_PILL_ID} .glass-more-label {
        display: none !important;
      }

      #${TOP_PILL_ID} .glass-mobirise-burger {
        display: inline-flex !important;
      }

      #${BOTTOM_PILL_ID} .glass-item-text {
        display: none !important;
      }

      #${BOTTOM_PILL_ID} .glass-nav-item .glass-item-icon,
      #${BOTTOM_PILL_ID} .glass-nav-item .glass-item-icon * {
        font-size: 24px !important;
        width: 24px !important;
        height: 24px !important;
      }
    }
  `;
  document.head.appendChild(style);

  function extractIcon(el) {
    const icon = el.querySelector('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i');
    if (icon) {
      const clone = icon.cloneNode(true);
      clone.classList.add('glass-item-icon');
      return clone.outerHTML;
    }
    const text = (el.textContent || '').trim();
    const firstCode = text.codePointAt(0);
    if (firstCode && firstCode > 0x2500) {
      return `<span class="glass-item-icon">${String.fromCodePoint(firstCode)}</span>`;
    }
    return '<span class="glass-item-icon">•</span>';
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

    const fontFamily = (primaryCs && primaryCs.fontFamily) || (fallbackCs && fallbackCs.fontFamily) || '';
    const fontSize = (primaryCs && primaryCs.fontSize) || (fallbackCs && fallbackCs.fontSize) || '';
    const fontWeight = (primaryCs && primaryCs.fontWeight) || (fallbackCs && fallbackCs.fontWeight) || '';
    const fontStyle = (primaryCs && primaryCs.fontStyle) || (fallbackCs && fallbackCs.fontStyle) || '';
    const letterSpacing = (primaryCs && primaryCs.letterSpacing) || (fallbackCs && fallbackCs.letterSpacing) || '';
    const textTransform = (primaryCs && primaryCs.textTransform) || (fallbackCs && fallbackCs.textTransform) || '';

    let color = primaryCs ? primaryCs.color : '';
    if (isBlackOrDefaultColor(color) && fallbackCs && !isBlackOrDefaultColor(fallbackCs.color)) {
      color = fallbackCs.color;
    }

    if (fontFamily) target.style.setProperty('font-family', fontFamily, 'important');
    if (fontSize) target.style.setProperty('font-size', fontSize, 'important');
    if (fontWeight) target.style.setProperty('font-weight', fontWeight, 'important');
    if (fontStyle) target.style.setProperty('font-style', fontStyle, 'important');
    if (letterSpacing) target.style.setProperty('letter-spacing', letterSpacing, 'important');
    if (textTransform) target.style.setProperty('text-transform', textTransform, 'important');
    if (color) target.style.setProperty('color', color, 'important');
  }

  function styleNavbarPill() {
    if (document.getElementById(TOP_PILL_ID) && document.getElementById(BOTTOM_PILL_ID)) {
      document.documentElement.classList.add('glass-split-ready');
      return;
    }

    const nav = document.querySelector('nav.navbar');
    if (!nav) return;

    let pill = document.querySelector('nav.navbar > .container, nav.navbar > .container-fluid');
    if (!pill) {
      const links = Array.from(document.querySelectorAll('a'));
      const merchLink = links.find((a) => a.textContent.trim() === 'Merch');
      if (merchLink) {
        let parent = merchLink.parentElement;
        while (parent && parent !== document.body) {
          const rect = parent.getBoundingClientRect();
          if (
            rect.width >= 480 &&
            rect.width < window.innerWidth - 24 &&
            rect.height >= 44 &&
            rect.height <= 110 &&
            rect.top < 120
          ) {
            pill = parent;
            break;
          }
          parent = parent.parentElement;
        }
      }
    }

    const pillRect = pill ? pill.getBoundingClientRect() : null;
    const pillWidth = pillRect && pillRect.width > 0 ? `${Math.round(pillRect.width)}px` : '100%';
    const pillHeight = pillRect && pillRect.height > 0 ? `${Math.round(pillRect.height)}px` : 'auto';

    const brandEl = nav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const brandImg = brandEl ? brandEl.querySelector('img') : null;
    const brandHref = (brandEl && brandEl.getAttribute('href')) || 'index.html';
    const brandName = 'Rorabina';

    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;

    let mobileApp = null;
    const bottomItems = [];
    const moreItems = [];

    const topItems = Array.from(nav.querySelectorAll('.navbar-nav > .nav-item, .navbar-nav > li'));
    topItems.forEach((li) => {
      const dropLinks = Array.from(li.querySelectorAll('.dropdown-menu a, .dropdown-item'));
      const mainLink = li.querySelector(':scope > a.nav-link, :scope > a');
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
      const text = cleanText(mainLink);
      const href = mainLink.getAttribute('href') || '#';
      const iconHtml = extractIcon(mainLink);

      if (label.includes('mobile app')) {
        mobileApp = { text, href, iconHtml, sourceEl: mainLink };
      } else {
        bottomItems.push({ text, href, iconHtml, sourceEl: mainLink });
      }
    });

    // Top Glass Pill: Branding logo + branding text + Mobile App + More / Mobile Burger
    const topPill = document.createElement('nav');
    topPill.id = TOP_PILL_ID;
    topPill.className = 'glass-nav-pill glass-split-pill';
    topPill.style.width = pillWidth;
    topPill.style.minHeight = pillHeight;

    const brandGroup = document.createElement('a');
    brandGroup.className = 'glass-brand-group';
    brandGroup.href = brandHref;
    copyTypography(brandTextSource, brandGroup, sampleLink);

    if (brandImg && brandImg.getAttribute('src')) {
      const imgClone = document.createElement('img');
      imgClone.src = brandImg.getAttribute('src');
      imgClone.alt = brandName;
      const imgRect = brandImg.getBoundingClientRect();
      const size = Math.max(Math.round(imgRect.height || 0), Math.round(imgRect.width || 0)) || 36;
      imgClone.style.setProperty('width', `${size}px`, 'important');
      imgClone.style.setProperty('height', `${size}px`, 'important');
      brandGroup.appendChild(imgClone);
    }

    const brandLabel = document.createElement('span');
    brandLabel.className = 'glass-brand-text';
    brandLabel.textContent = brandName;
    copyTypography(sampleLink, brandLabel, brandTextSource);
    brandGroup.appendChild(brandLabel);
    topPill.appendChild(brandGroup);

    const topRight = document.createElement('div');
    topRight.className = 'glass-top-right';

    if (mobileApp) {
      const appBtn = document.createElement('a');
      appBtn.className = 'glass-nav-item';
      appBtn.href = mobileApp.href;
      copyTypography(mobileApp.sourceEl, appBtn, sampleLink);
      appBtn.innerHTML = `<span class="glass-item-text">${mobileApp.text}</span>`;
      topRight.appendChild(appBtn);
    }

    const moreWrapper = document.createElement('div');
    moreWrapper.className = 'glass-more-wrapper';

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'glass-nav-item';
    moreBtn.setAttribute('aria-label', 'More menu');
    copyTypography(sampleLink, moreBtn, brandTextSource);
    moreBtn.innerHTML = `
      <span class="glass-item-text glass-more-label">More ▾</span>
      <span class="glass-mobirise-burger" aria-hidden="true"><span></span><span></span><span></span></span>
    `;

    const moreDropdown = document.createElement('div');
    moreDropdown.className = 'glass-more-dropdown';
    moreItems.forEach((m) => {
      const link = document.createElement('a');
      link.href = m.href;
      link.textContent = m.text;
      copyTypography(m.sourceEl, link, sampleDropItem);
      link.addEventListener('click', () => {
        moreWrapper.classList.remove('is-open');
      });
      moreDropdown.appendChild(link);
    });

    let closeTimer = null;
    let lastTouchToggle = 0;

    const openMore = () => {
      clearTimeout(closeTimer);
      moreWrapper.classList.add('is-open');
    };
    const closeMoreDelayed = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        moreWrapper.classList.remove('is-open');
      }, 200);
    };

    const toggleMore = (e) => {
      e.preventDefault();
      e.stopPropagation();
      moreWrapper.classList.toggle('is-open');
    };

    // Single-tap response on touch/Android without requiring a prior hover state
    moreBtn.addEventListener('touchend', (e) => {
      lastTouchToggle = Date.now();
      toggleMore(e);
    }, { passive: false });

    moreBtn.addEventListener('click', (e) => {
      if (Date.now() - lastTouchToggle < 400) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      toggleMore(e);
    });

    const isTouchDevice = () => window.matchMedia && window.matchMedia('(hover: none)').matches;

    moreWrapper.addEventListener('mouseenter', () => {
      if (!isTouchDevice()) openMore();
    });
    moreWrapper.addEventListener('mouseleave', () => {
      if (!isTouchDevice()) closeMoreDelayed();
    });
    moreDropdown.addEventListener('mouseenter', () => {
      if (!isTouchDevice()) openMore();
    });
    moreDropdown.addEventListener('mouseleave', () => {
      if (!isTouchDevice()) closeMoreDelayed();
    });

    document.addEventListener('click', (e) => {
      if (!moreWrapper.contains(e.target)) {
        moreWrapper.classList.remove('is-open');
      }
    });

    moreWrapper.appendChild(moreBtn);
    moreWrapper.appendChild(moreDropdown);
    topRight.appendChild(moreWrapper);
    topPill.appendChild(topRight);

    // Bottom Glass Pill: Menu icons + texts on Windows, icons only on Android
    const bottomPill = document.createElement('nav');
    bottomPill.id = BOTTOM_PILL_ID;
    bottomPill.className = 'glass-nav-pill glass-split-pill';
    bottomPill.style.width = pillWidth;
    bottomPill.style.minHeight = pillHeight;

    const bottomRow = document.createElement('div');
    bottomRow.className = 'glass-bottom-nav';

    bottomItems.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'glass-nav-item';
      link.href = item.href;
      link.setAttribute('aria-label', item.text);
      link.setAttribute('title', item.text);
      copyTypography(item.sourceEl, link, sampleLink);
      link.innerHTML = `${item.iconHtml}<span class="glass-item-text">${item.text}</span>`;
      bottomRow.appendChild(link);
    });

    bottomPill.appendChild(bottomRow);

    document.body.appendChild(topPill);
    document.body.appendChild(bottomPill);
    document.documentElement.classList.add('glass-split-ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', styleNavbarPill);
  } else {
    styleNavbarPill();
  }
  window.addEventListener('load', styleNavbarPill);
})();