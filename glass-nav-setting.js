// Standalone Web Setting: Frosted Glass Navbar, Hover-Bridged Dropdowns & Back-to-Top Circle
(function applyGlassNavSetting() {
  if (document.getElementById('glass-nav-setting-styles')) return;

  const style = document.createElement('style');
  style.id = 'glass-nav-setting-styles';
  style.textContent = `
    /* Keep the outer full-width Mobirise header/nav completely invisible even on hover */
    section[class*="menu"],
    header,
    nav.navbar,
    nav.navbar:hover,
    nav.navbar.scrolled,
    nav.navbar.opened {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    /* Pill container with subtle white borderline and soft ambient shadow */
    .glass-nav-pill {
      position: relative !important;
      overflow: visible !important;
      border-radius: 999px !important;
      background: transparent !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow:
        0 8px 28px rgba(0, 0, 0, 0.16),
        inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
    }

    .glass-nav-pill:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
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

    /* Matching high-transparency frosted glass with white borderline for dropdown menus */
    .glass-nav-pill .dropdown-menu,
    .glass-nav-pill .nav-item.dropdown .dropdown-menu,
    .glass-nav-pill ul ul {
      margin-top: 0 !important;
      top: 100% !important;
      padding: 8px !important;
      border-radius: 20px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      background-color: rgba(255, 255, 255, 0.04) !important;
      backdrop-filter: blur(16px) saturate(145%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
      border: 1px solid rgba(255, 255, 255, 0.24) !important;
      box-shadow:
        0 12px 32px rgba(0, 0, 0, 0.20),
        inset 0 1px 0 rgba(255, 255, 255, 0.30) !important;
    }

    /* Invisible hover bridge above the dropdown so moving the cursor downward never closes the menu */
    .glass-nav-pill .dropdown-menu::before,
    .glass-nav-pill ul ul::before {
      content: "" !important;
      position: absolute !important;
      top: -14px !important;
      left: 0 !important;
      right: 0 !important;
      height: 14px !important;
      background: transparent !important;
    }

    /* Individual dropdown link hover highlight */
    .glass-nav-pill .dropdown-menu .dropdown-item,
    .glass-nav-pill .dropdown-menu a {
      border-radius: 12px !important;
      padding: 8px 14px !important;
      background: transparent !important;
      transition: background-color 0.2s ease, color 0.2s ease !important;
    }

    .glass-nav-pill .dropdown-menu .dropdown-item:hover,
    .glass-nav-pill .dropdown-menu a:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }

    /* Matching Frosted Glass Effect on Back-to-Top Arrow Button */
    #scrollToTop,
    .scrollToTop {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
    }

    #scrollToTop a,
    .scrollToTop a {
      position: relative !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      border-radius: 50% !important;
      background: transparent !important;
      background-color: transparent !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow:
        0 8px 28px rgba(0, 0, 0, 0.16),
        inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      overflow: hidden !important;
      color: #ffffff !important;
      transition: border-color 0.25s ease, box-shadow 0.25s ease, color 0.2s ease !important;
    }

    #scrollToTop a::before,
    .scrollToTop a::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 50% !important;
      background: rgba(255, 255, 255, 0.025) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      z-index: 0 !important;
      pointer-events: none !important;
      transition: background-color 0.25s ease !important;
    }

    #scrollToTop a:hover,
    .scrollToTop a:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    #scrollToTop a:hover::before,
    .scrollToTop a:hover::before {
      background: rgba(255, 255, 255, 0.05) !important;
    }

    /* Keep Mobirise's arrow above the glass ::before layer */
    #scrollToTop a > *,
    .scrollToTop a > *,
    #scrollToTop a > *::before,
    .scrollToTop a > *::before,
    #scrollToTop a > *::after,
    .scrollToTop a > *::after,
    #scrollToTop a::after,
    .scrollToTop a::after {
      z-index: 1 !important;
    }

    /* Dark arrow over light/white content while keeping subtle white circle border */
    #scrollToTop a.rorabina-arrow-dark,
    .scrollToTop a.rorabina-arrow-dark {
      color: #111827 !important;
      border-color: rgba(255, 255, 255, 0.28) !important;
    }

    #scrollToTop a.rorabina-arrow-dark:hover,
    .scrollToTop a.rorabina-arrow-dark:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    #scrollToTop a.rorabina-arrow-dark > *,
    .scrollToTop a.rorabina-arrow-dark > *,
    #scrollToTop a.rorabina-arrow-dark > *::before,
    .scrollToTop a.rorabina-arrow-dark > *::before,
    #scrollToTop a.rorabina-arrow-dark > *::after,
    .scrollToTop a.rorabina-arrow-dark > *::after,
    #scrollToTop a.rorabina-arrow-dark::after,
    .scrollToTop a.rorabina-arrow-dark::after {
      color: #111827 !important;
      fill: #111827 !important;
      stroke: #111827 !important;
    }

    /* Light arrow over dark content while keeping subtle white circle border */
    #scrollToTop a.rorabina-arrow-light,
    .scrollToTop a.rorabina-arrow-light {
      color: #ffffff !important;
      border-color: rgba(255, 255, 255, 0.28) !important;
    }

    #scrollToTop a.rorabina-arrow-light:hover,
    .scrollToTop a.rorabina-arrow-light:hover {
      border-color: rgba(255, 255, 255, 0.42) !important;
    }

    #scrollToTop a.rorabina-arrow-light > *,
    .scrollToTop a.rorabina-arrow-light > *,
    #scrollToTop a.rorabina-arrow-light > *::before,
    .scrollToTop a.rorabina-arrow-light > *::before,
    #scrollToTop a.rorabina-arrow-light > *::after,
    .scrollToTop a.rorabina-arrow-light > *::after,
    #scrollToTop a.rorabina-arrow-light::after,
    .scrollToTop a.rorabina-arrow-light::after {
      color: #ffffff !important;
      fill: #ffffff !important;
      stroke: #ffffff !important;
    }
  `;
  document.head.appendChild(style);

  function parseRgba(colorStr) {
    if (!colorStr || colorStr === 'transparent') return null;
    const match = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!match) return null;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const a = match[4] !== undefined ? Number(match[4]) : 1;
    if (a <= 0.05) return null;
    return { r, g, b, a };
  }

  function isLightColor({ r, g, b }) {
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return luminance > 0.48;
  }

  function getBackgroundBehindElement(el) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) return null;

    const hostContainer = el.closest('#scrollToTop, .scrollToTop') || el;
    const prevVisibility = hostContainer.style.visibility;
    const prevPointerEvents = hostContainer.style.pointerEvents;

    hostContainer.style.pointerEvents = 'none';
    hostContainer.style.visibility = 'hidden';
    const hit = document.elementFromPoint(cx, cy);
    hostContainer.style.visibility = prevVisibility;
    hostContainer.style.pointerEvents = prevPointerEvents;

    let current = hit;
    while (current && current !== document.documentElement) {
      const bg = parseRgba(window.getComputedStyle(current).backgroundColor);
      if (bg) return bg;
      current = current.parentElement;
    }

    return parseRgba(window.getComputedStyle(document.body).backgroundColor) || { r: 0, g: 0, b: 0, a: 1 };
  }

  function applyArrowColorToGlyphs(btn, isLightBg) {
    const targetColor = isLightBg ? '#111827' : '#ffffff';
    const candidates = [btn, ...btn.querySelectorAll('*')];

    candidates.forEach((node) => {
      node.style.setProperty('color', targetColor, 'important');
      if (node.tagName && ['svg', 'path', 'polygon', 'polyline', 'circle', 'rect', 'line', 'g'].includes(node.tagName.toLowerCase())) {
        node.style.setProperty('fill', targetColor, 'important');
        node.style.setProperty('stroke', targetColor, 'important');
      }
      ['::before', '::after'].forEach((pseudo) => {
        const cs = window.getComputedStyle(node, pseudo);
        if (cs && cs.content && cs.content !== 'none' && cs.content !== '""') {
          node.style.setProperty('color', targetColor, 'important');
          if (parseFloat(cs.borderTopWidth) > 0) node.style.setProperty('border-top-color', targetColor, 'important');
          if (parseFloat(cs.borderRightWidth) > 0) node.style.setProperty('border-right-color', targetColor, 'important');
          if (parseFloat(cs.borderBottomWidth) > 0) node.style.setProperty('border-bottom-color', targetColor, 'important');
          if (parseFloat(cs.borderLeftWidth) > 0) node.style.setProperty('border-left-color', targetColor, 'important');
        }
      });
    });
  }

  function updateArrowContrast() {
    const buttons = document.querySelectorAll('#scrollToTop a, .scrollToTop a');
    buttons.forEach((btn) => {
      const bg = getBackgroundBehindElement(btn);
      if (!bg) return;
      const lightBg = isLightColor(bg);
      if (lightBg) {
        btn.classList.add('rorabina-arrow-dark');
        btn.classList.remove('rorabina-arrow-light');
      } else {
        btn.classList.add('rorabina-arrow-light');
        btn.classList.remove('rorabina-arrow-dark');
      }
      applyArrowColorToGlyphs(btn, lightBg);
    });
  }

  function styleNavbarPill() {
    let pill = document.querySelector('nav.navbar > .container, nav.navbar > .container-fluid');

    if (!pill) {
      const links = Array.from(document.querySelectorAll('a'));
      const merchLink = links.find(a => a.textContent.trim() === 'Merch');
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

    if (pill) {
      pill.classList.add('glass-nav-pill');
    }
  }

  let rafPending = false;
  function scheduleArrowUpdate() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      updateArrowContrast();
    });
  }

  function init() {
    styleNavbarPill();
    updateArrowContrast();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('load', updateArrowContrast);
  window.addEventListener('scroll', scheduleArrowUpdate, { passive: true });
  window.addEventListener('resize', scheduleArrowUpdate, { passive: true });
})();
