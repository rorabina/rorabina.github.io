// Rorabina Bottom-Anchored Frosted Glass Navbar Setting
(function applyBottomGlassNavSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'rorabina-bottom-glass-nav-style';

  const css = `
    /* Reserve breathing room at bottom so footer / attribution never sits hidden behind the bottom navbar */
    body {
      padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px)) !important;
    }

    /* Anchor Mobirise navbar to bottom of viewport while keeping floating pill styling */
    section[class*="menu"] .navbar,
    section[class*="menu"] .navbar.navbar-fixed-top,
    section[class*="menu"] .navbar.navbar-expand-lg,
    nav.navbar {
      position: fixed !important;
      top: auto !important;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: min(94vw, 960px) !important;
      z-index: 1030 !important;
      border-radius: 999px !important;
      background: transparent !important;
      background-color: transparent !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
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

    /* Open "More" dropdown upward above the bottom navbar */
    section[class*="menu"] .dropdown-menu,
    nav.navbar .dropdown-menu {
      top: auto !important;
      bottom: calc(100% + 12px) !important;
      margin-top: 0 !important;
      margin-bottom: 0 !important;
      background: rgba(18, 22, 32, 0.88) !important;
      backdrop-filter: blur(16px) saturate(140%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(140%) !important;
      border: 1px solid rgba(255, 255, 255, 0.24) !important;
      border-radius: 16px !important;
    }

    /* Open collapsed mobile menu upward above the bottom pill on Android / narrow screens */
    @media (max-width: 991.98px) {
      section[class*="menu"] .navbar,
      nav.navbar {
        width: calc(100vw - 24px) !important;
        border-radius: 24px !important;
      }

      section[class*="menu"] .navbar-collapse,
      nav.navbar .navbar-collapse {
        position: absolute !important;
        bottom: calc(100% + 10px) !important;
        left: 0 !important;
        right: 0 !important;
        max-height: 65vh !important;
        overflow-y: auto !important;
        padding: 14px 18px !important;
        border-radius: 20px !important;
        background: rgba(18, 22, 32, 0.92) !important;
        backdrop-filter: blur(16px) saturate(140%) !important;
        -webkit-backdrop-filter: blur(16px) saturate(140%) !important;
        border: 1px solid rgba(255, 255, 255, 0.24) !important;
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
