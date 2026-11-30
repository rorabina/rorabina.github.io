// Rorabina Bottom-Anchored Frosted Glass Navbar Setting
(function applyBottomGlassNavSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'rorabina-bottom-glass-nav-style';

  const css = `
    /* Reserve breathing room at bottom so footer / attribution never sits hidden behind the bottom navbar */
    body {
      padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px)) !important;
    }

    /* Anchor Mobirise navbar to bottom center of viewport on a single horizontal row */
    section[class*="menu"] .navbar,
    section[class*="menu"] .navbar.navbar-fixed-top,
    section[class*="menu"] .navbar.navbar-expand-lg,
    nav.navbar {
      position: fixed !important;
      top: auto !important;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: min(96vw, 1140px) !important;
      min-height: 54px !important;
      z-index: 1030 !important;
      border-radius: 999px !important;
      background: transparent !important;
      background-color: transparent !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      overflow: visible !important;
    }

    section[class*="menu"] .navbar::before,
    nav.navbar::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: inherit !important;
      background: rgba(255, 255, 255, 0.04) !important;
      backdrop-filter: blur(14px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
      z-index: -1 !important;
      pointer-events: none !important;
    }

    /* Keep desktop / wide nav items on a single line without wrapping */
    section[class*="menu"] .navbar .container,
    section[class*="menu"] .navbar .container-fluid,
    section[class*="menu"] .navbar-collapse,
    section[class*="menu"] .navbar-nav {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 6px !important;
    }

    section[class*="menu"] .navbar-nav .nav-item,
    section[class*="menu"] .navbar-nav .nav-link,
    section[class*="menu"] .navbar-brand {
      white-space: nowrap !important;
      flex-shrink: 0 !important;
    }

    /* Clear frosted glass dropdown opening UPWARD above "More" on all viewports */
    section[class*="menu"] .dropdown,
    nav.navbar .dropdown {
      position: relative !important;
    }

    section[class*="menu"] .dropdown-menu,
    section[class*="menu"] .dropdown-menu.show,
    nav.navbar .dropdown-menu,
    nav.navbar .dropdown-menu.show {
      position: absolute !important;
      top: auto !important;
      bottom: calc(100% + 12px) !important;
      left: 50% !important;
      right: auto !important;
      transform: translateX(-50%) !important;
      margin-top: 0 !important;
      margin-bottom: 0 !important;
      min-width: 190px !important;
      padding: 8px 6px !important;
      border-radius: 18px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      backdrop-filter: blur(16px) saturate(150%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(150%) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      z-index: 1050 !important;
    }

    section[class*="menu"] .dropdown-menu .dropdown-item,
    nav.navbar .dropdown-menu .dropdown-item {
      background: transparent !important;
      border-radius: 12px !important;
      padding: 8px 14px !important;
    }

    section[class*="menu"] .dropdown-menu .dropdown-item:hover,
    nav.navbar .dropdown-menu .dropdown-item:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }

    /* Android / narrow screens (< 992px): Show all icons in a single bottom row and omit text labels instead of collapsing */
    @media (max-width: 991.98px) {
      section[class*="menu"] .navbar,
      nav.navbar {
        width: calc(100vw - 24px) !important;
        max-width: 440px !important;
        border-radius: 999px !important;
        padding: 6px 12px !important;
      }

      section[class*="menu"] .navbar-toggler,
      nav.navbar .navbar-toggler {
        display: none !important;
      }

      section[class*="menu"] .navbar-collapse,
      section[class*="menu"] .navbar-collapse.collapse,
      section[class*="menu"] .navbar-collapse.collapsing,
      section[class*="menu"] .navbar-collapse.show,
      nav.navbar .navbar-collapse {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: space-around !important;
        position: static !important;
        width: auto !important;
        flex: 1 1 auto !important;
        padding: 0 !important;
        margin: 0 !important;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        overflow: visible !important;
      }

      section[class*="menu"] .navbar-nav {
        width: 100% !important;
        justify-content: space-around !important;
        gap: 4px !important;
      }

      section[class*="menu"] .navbar-brand span:not([class*="mobi"]):not([class*="mbr-iconfont"]):not([class*="fa"]),
      section[class*="menu"] .navbar-brand .navbar-caption-wrap {
        display: none !important;
      }

      /* Hide text nodes inside nav links while keeping icon spans visible */
      section[class*="menu"] .nav-link,
      section[class*="menu"] .dropdown-toggle {
        font-size: 0 !important;
        line-height: 1 !important;
        padding: 8px 10px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      section[class*="menu"] .nav-link [class*="mobi"],
      section[class*="menu"] .nav-link [class*="mbr-iconfont"],
      section[class*="menu"] .nav-link [class*="fa"],
      section[class*="menu"] .nav-link svg,
      section[class*="menu"] .nav-link i,
      section[class*="menu"] .dropdown-toggle [class*="mobi"],
      section[class*="menu"] .dropdown-toggle [class*="mbr-iconfont"],
      section[class*="menu"] .dropdown-toggle [class*="fa"],
      section[class*="menu"] .dropdown-toggle svg,
      section[class*="menu"] .dropdown-toggle i {
        font-size: 20px !important;
        line-height: 1 !important;
        margin: 0 !important;
      }

      /* Keep More dropdown above the Android icon bar and inside viewport bounds */
      section[class*="menu"] .dropdown-menu,
      section[class*="menu"] .dropdown-menu.show {
        position: fixed !important;
        top: auto !important;
        bottom: calc(76px + env(safe-area-inset-bottom, 0px)) !important;
        left: 50% !important;
        right: auto !important;
        transform: translateX(-50%) !important;
        font-size: 14px !important;
        min-width: 200px !important;
        max-height: 60vh !important;
        overflow-y: auto !important;
      }

      section[class*="menu"] .dropdown-menu .dropdown-item {
        font-size: 14px !important;
      }
    }
  `;

  function mountStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (document.body || document.head).appendChild(style);
  }

  // Smooth scroll when clicking "Scroll to Top" links/buttons
  function bindSmoothScrollTop() {
    document.addEventListener('click', function (e) {
      const target = e.target.closest('a[href="#top"], [data-scroll-top], .scroll-to-top-btn');
      if (!target) return;
      const text = (target.textContent || '').trim().toLowerCase();
      if (target.getAttribute('href') === '#top' || text === 'scroll to top' || text === 'top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mountStyle();
      bindSmoothScrollTop();
    });
  } else {
    mountStyle();
    bindSmoothScrollTop();
  }
})();
