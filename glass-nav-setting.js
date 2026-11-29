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
  `;
  document.head.appendChild(style);

  function getNavFontColor() {
    const pill = document.querySelector('.glass-nav-pill');
    const sample =
      pill?.querySelector('.nav-link, .navbar-brand, a, span') ||
      pill ||
      document.querySelector('nav.navbar .nav-link, nav.navbar a, nav.navbar');
    if (!sample) return null;
    const color = window.getComputedStyle(sample).color;
    return color && color !== 'transparent' ? color : null;
  }

  function applyColorToArrow(btn, targetColor) {
    if (!targetColor) return;
    btn.style.setProperty('color', targetColor, 'important');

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

  function syncArrowToNavFontColor() {
    const navColor = getNavFontColor();
    if (!navColor) return;
    document.querySelectorAll('#scrollToTop a, .scrollToTop a').forEach((btn) => {
      applyColorToArrow(btn, navColor);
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
  function scheduleSync() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      syncArrowToNavFontColor();
    });
  }

  function init() {
    styleNavbarPill();
    syncArrowToNavFontColor();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('load', syncArrowToNavFontColor);
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
})();
