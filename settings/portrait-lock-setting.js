/**
 * Rorabina Standalone Setting: Portrait-style layout scoped to carousels (.embla) on narrow landscape screens
 * - Keeps the rest of the website free to adapt naturally to Android landscape.
 * - Constrains and centers .embla carousels to a portrait-like width on narrow landscape viewports.
 */
(function applyCarouselPortraitLockSetting() {
  if (window.location.pathname.startsWith("/app/")) return;

  const STYLE_ID = "rorabina-carousel-portrait-lock-style";
  const narrowLandscapeQuery = window.matchMedia(
    "(orientation: landscape) and (max-height: 540px) and (max-width: 1199.98px)"
  );

  const cssText = `
    @media (orientation: landscape) and (max-height: 540px) and (max-width: 1199.98px) {
      .embla {
        max-width: 440px !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }

      .embla .embla__viewport {
        width: 100% !important;
        max-width: 440px !important;
        margin-left: auto !important;
        margin-right: auto !important;
        overflow: hidden !important;
      }
    }
  `;

  function syncCarouselPortraitLayout() {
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
    document.addEventListener("DOMContentLoaded", syncCarouselPortraitLayout);
  } else {
    syncCarouselPortraitLayout();
  }

  window.addEventListener("resize", syncCarouselPortraitLayout);
  window.addEventListener("orientationchange", syncCarouselPortraitLayout);
  if (typeof narrowLandscapeQuery.addEventListener === "function") {
    narrowLandscapeQuery.addEventListener("change", syncCarouselPortraitLayout);
  }
})();
