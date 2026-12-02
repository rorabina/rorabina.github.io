/**
 * Rorabina Precision Animated Header Setting
 * - Leaves Title 2 completely untouched at its Mobirise-configured position and default font size.
 * - Positions the hero title block toward the top-left without breaking word-fade animations.
 * - Positions the timestamp subtitle toward the bottom-right without crushing or clipping the text.
 * - Accounts for CSS zoom (e.g. zoom: 0.8) and horizontal carousel card offsets.
 */

document.addEventListener("DOMContentLoaded", function () {
  const path = window.location.pathname;
  if (!path.endsWith("index.html") && path !== "/" && path !== "") return;

  const headerElement = document.querySelector(".mbr-section-title");
  if (!headerElement) return;

  const heroSection = headerElement.closest("section");
  if (!heroSection) return;

  if (window.getComputedStyle(heroSection).position === "static") {
    heroSection.style.setProperty("position", "relative", "important");
  }

  function getEffectiveZoom() {
    const htmlZoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || "1") || 1;
    const bodyZoom = parseFloat(window.getComputedStyle(document.body).zoom || "1") || 1;
    return htmlZoom * bodyZoom || 1;
  }

  function findSubtitleElement(section, titleEl) {
    const explicitClock = section.querySelector("#pst-clock, .pst-clock, .mbr-section-subtitle");
    if (explicitClock && !titleEl.contains(explicitClock)) {
      return explicitClock;
    }

    const candidates = Array.from(section.querySelectorAll("p, small, span, div")).filter((el) => {
      if (el === titleEl || titleEl.contains(el) || el.contains(titleEl)) return false;
      if (el.closest(".mbr-section-title")) return false;
      const txt = (el.textContent || "").trim();
      if (!txt) return false;
      return /(?:Rabina Standard Time|Site Last Updated|PST|PDT|UTC|GMT)/i.test(txt);
    });

    return (
      candidates.find((el) => !candidates.some((other) => other !== el && el.contains(other))) || null
    );
  }

  const titleContainer =
    headerElement.closest(".mbr-col-md-10, .mbr-col-md-12, .col-12, .col-md-10, .col-md-8") || headerElement;
  const subtitleElement = findSubtitleElement(heroSection, headerElement);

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

  function computeAlignedRightOffset() {
    const zoom = getEffectiveZoom();
    const sectionRect = heroSection.getBoundingClientRect();
    const card =
      heroSection.querySelector(".carousel-item.active .card, .item.active, .card-wrapper, .mbr-card") ||
      heroSection.querySelector(".card, .item");

    if (card) {
      const cardRect = card.getBoundingClientRect();
      const rightEdgeDist = (sectionRect.right - cardRect.right) / zoom;
      if (Number.isFinite(rightEdgeDist) && rightEdgeDist >= 0) {
        return Math.max(20, Math.round(rightEdgeDist));
      }
    }
    return window.innerWidth <= 768 ? 20 : 36;
  }

  function computeUpwardBottomOffset() {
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
    return bottomOffset;
  }

  function placeTitleAtTopLeft() {
    const { topOffset, leftOffset } = computeTopLeftOffset();
    titleContainer.style.setProperty("position", "absolute", "important");
    titleContainer.style.setProperty("top", `${topOffset}px`, "important");
    titleContainer.style.setProperty("left", `${leftOffset}px`, "important");
    titleContainer.style.setProperty("right", "auto", "important");
    titleContainer.style.setProperty("bottom", "auto", "important");
    titleContainer.style.setProperty("width", "auto", "important");
    titleContainer.style.setProperty("max-width", "min(680px, calc(100% - 72px))", "important");
    titleContainer.style.setProperty("margin", "0", "important");
    titleContainer.style.setProperty("text-align", "left", "important");
    titleContainer.style.setProperty("z-index", "5", "important");

    headerElement.style.setProperty("text-align", "left", "important");
  }

  function placeSubtitleAtBottomRight() {
    if (!subtitleElement) return;
    const zoom = getEffectiveZoom();
    const rightOffset = computeAlignedRightOffset();
    const bottomOffset = computeUpwardBottomOffset();
    const unscaledHeroWidth = heroSection.getBoundingClientRect().width / zoom;
    const maxAllowedWidth = Math.max(320, Math.round(unscaledHeroWidth - rightOffset - 24));

    subtitleElement.style.setProperty("position", "absolute", "important");
    subtitleElement.style.setProperty("right", `${rightOffset}px`, "important");
    subtitleElement.style.setProperty("bottom", `${bottomOffset}px`, "important");
    subtitleElement.style.setProperty("left", "auto", "important");
    subtitleElement.style.setProperty("top", "auto", "important");
    subtitleElement.style.setProperty("width", "auto", "important");
    subtitleElement.style.setProperty("max-width", `${maxAllowedWidth}px`, "important");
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
