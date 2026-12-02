/**
 * Rorabina Precision Animated Header Setting
 * - Leaves Title 2 untouched.
 * - Positions h1.mbr-section-title toward top-left without squeezing its width or breaking animations.
 * - Positions h5.mbr-section-subtitle toward bottom-right without crushing text.
 * - Accounts for CSS zoom (e.g. zoom: 0.8) and split glass navbars.
 */

document.addEventListener("DOMContentLoaded", function () {
  const path = window.location.pathname;
  if (!path.endsWith("index.html") && path !== "/" && path !== "") return;

  const headerElement = document.querySelector("h1.mbr-section-title, .mbr-section-title");
  if (!headerElement) return;

  const heroSection = headerElement.closest("section");
  if (!heroSection) return;

  if (window.getComputedStyle(heroSection).position === "static") {
    heroSection.style.setProperty("position", "relative", "important");
  }

  const subtitleElement =
    heroSection.querySelector("h5.mbr-section-subtitle, .mbr-section-subtitle, #pst-clock, .pst-clock") ||
    null;

  const titleContainer =
    headerElement.closest(".mbr-col-md-10, .mbr-col-md-12, .col-12, .col-md-10, .col-md-8") || headerElement;

  function getEffectiveZoom() {
    const htmlZoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || "1") || 1;
    const bodyZoom = parseFloat(window.getComputedStyle(document.body).zoom || "1") || 1;
    return htmlZoom * bodyZoom || 1;
  }

  function computeTopLeftOffset() {
    const zoom = getEffectiveZoom();
    const topBar = document.getElementById("split-top-nav-bar");
    const sectionRect = heroSection.getBoundingClientRect();

    let topOffset = 28;
    if (topBar) {
      const barRect = topBar.getBoundingClientRect();
      const overlap = (barRect.bottom - sectionRect.top) / zoom;
      if (overlap > 0) {
        topOffset = Math.round(overlap + 18);
      }
    }

    const leftOffset = window.innerWidth <= 768 ? 20 : 36;
    return { topOffset, leftOffset };
  }

  function computeBottomRightOffset() {
    const zoom = getEffectiveZoom();
    const bottomBar = document.getElementById("split-bottom-nav-bar");
    const sectionRect = heroSection.getBoundingClientRect();

    let bottomOffset = 28;
    if (bottomBar) {
      const barRect = bottomBar.getBoundingClientRect();
      const overlap = (sectionRect.bottom - barRect.top) / zoom;
      if (overlap > 0) {
        bottomOffset = Math.round(overlap + 18);
      }
    }

    const rightOffset = window.innerWidth <= 768 ? 20 : 36;
    return { bottomOffset, rightOffset };
  }

  function placeTitleAtTopLeft() {
    const zoom = getEffectiveZoom();
    const { topOffset, leftOffset } = computeTopLeftOffset();
    const unscaledHeroWidth = heroSection.getBoundingClientRect().width / zoom;
    const maxTitleWidth = Math.max(340, Math.round(unscaledHeroWidth - leftOffset * 2));

    titleContainer.style.setProperty("position", "absolute", "important");
    titleContainer.style.setProperty("top", `${topOffset}px`, "important");
    titleContainer.style.setProperty("left", `${leftOffset}px`, "important");
    titleContainer.style.setProperty("right", "auto", "important");
    titleContainer.style.setProperty("bottom", "auto", "important");
    titleContainer.style.setProperty("width", `${maxTitleWidth}px`, "important");
    titleContainer.style.setProperty("max-width", `calc(100% - ${leftOffset * 2}px)`, "important");
    titleContainer.style.setProperty("margin", "0", "important");
    titleContainer.style.setProperty("text-align", "left", "important");
    titleContainer.style.setProperty("z-index", "5", "important");

    headerElement.style.setProperty("text-align", "left", "important");
  }

  function placeSubtitleAtBottomRight() {
    if (!subtitleElement) return;
    const zoom = getEffectiveZoom();
    const { bottomOffset, rightOffset } = computeBottomRightOffset();
    const unscaledHeroWidth = heroSection.getBoundingClientRect().width / zoom;
    const maxSubWidth = Math.max(320, Math.round(unscaledHeroWidth - rightOffset - 24));

    subtitleElement.style.setProperty("position", "absolute", "important");
    subtitleElement.style.setProperty("right", `${rightOffset}px`, "important");
    subtitleElement.style.setProperty("bottom", `${bottomOffset}px`, "important");
    subtitleElement.style.setProperty("left", "auto", "important");
    subtitleElement.style.setProperty("top", "auto", "important");
    subtitleElement.style.setProperty("width", "auto", "important");
    subtitleElement.style.setProperty("min-width", "320px", "important");
    subtitleElement.style.setProperty("max-width", `${maxSubWidth}px`, "important");
    subtitleElement.style.setProperty("white-space", "normal", "important");
    subtitleElement.style.setProperty("margin", "0", "important");
    subtitleElement.style.setProperty("text-align", "right", "important");
    subtitleElement.style.setProperty("z-index", "5", "important");
  }

  function syncLayoutPositions() {
    placeTitleAtTopLeft();
    placeSubtitleAtBottomRight();
  }

  syncLayoutPositions();
  window.addEventListener("resize", syncLayoutPositions);
  window.addEventListener("load", () => {
    syncLayoutPositions();
    setTimeout(syncLayoutPositions, 250);
  });

  if (subtitleElement) {
    const subtitleObserver = new MutationObserver(placeSubtitleAtBottomRight);
    subtitleObserver.observe(subtitleElement, { childList: true, characterData: true, subtree: true });
  }
});
