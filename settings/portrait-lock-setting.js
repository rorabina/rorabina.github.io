/**
 * Rorabina Standalone Setting: Portrait-style layout on narrow landscape screens
 * - Keeps handheld landscape viewports structured like a portrait column.
 * - Prevents article and card images from blowing up or clipping in landscape.
 * - Leaves desktop/Windows and portrait mode untouched.
 */
(function applyPortraitLockSetting() {
  if (window.location.pathname.startsWith("/app/")) return;

  const STYLE_ID = "rorabina-portrait-lock-style";
  const narrowLandscapeQuery = window.matchMedia(
    "(orientation: landscape) and (max-height: 520px) and (max-width: 1199.98px)"
  );

  const cssText = `
    @media (orientation: landscape) and (max-height: 520px) and (max-width: 1199.98px) {
      html, body {
        overflow-x: clip !important;
      }

      body > section,
      body > div:not(#split-bottom-nav-bar):not(#glass-bottom-nav-pill):not(#rorabina-bottom-glass-bar) {
        max-width: 460px !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }

      section img {
        max-width: 100% !important;
        height: auto !important;
      }
    }
  `;

  function syncPortraitLayout() {
    const existing = document.getElementById(STYLE_ID);
    if (narrowLandscapeQuery.matches) {
      if (!existing) {
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = cssText;
        (document.head || document.documentElement).appendChild(style);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncPortraitLayout);
  } else {
    syncPortraitLayout();
  }

  window.addEventListener("resize", syncPortraitLayout);
  window.addEventListener("orientationchange", syncPortraitLayout);
  if (typeof narrowLandscapeQuery.addEventListener === "function") {
    narrowLandscapeQuery.addEventListener("change", syncPortraitLayout);
  }
})();
