/**
 * Rorabina Precision Animated Header Setting
 * - Leaves Title 2 completely untouched at its Mobirise-configured position and default font size.
 * - Moves the animated hero text block to the top-left of the hero section.
 * - Moves the timestamp subtitle to the bottom-right of the hero box, opposite the top-left title.
 * - Keeps word and letter spacing even and consistent on both Android and desktop, before and after animations.
 * - Accounts for CSS zoom (e.g. zoom: 0.8) and horizontal carousel card offsets so alignment stays exact.
 * - Preserves dynamic date/time content managed by external scripts.
 */

document.addEventListener("DOMContentLoaded", function () {
  // Strict homepage check
  const path = window.location.pathname;
  if (!path.endsWith("index.html") && path !== "/" && path !== "") return;

  // Target the main header title
  const headerElement = document.querySelector(".mbr-section-title");
  if (!headerElement) return;

  const heroSection = headerElement.closest("section");
  if (!heroSection) return;

  if (window.getComputedStyle(heroSection).position === "static") {
    heroSection.style.position = "relative";
  }

  const originalComputed = window.getComputedStyle(headerElement);
  const originalWordSpacing =
    originalComputed.wordSpacing && originalComputed.wordSpacing !== "0px"
      ? originalComputed.wordSpacing
      : "normal";
  const originalLetterSpacing = originalComputed.letterSpacing || "normal";

  function lockEvenSpacing(rootEl) {
    if (!rootEl) return;
    const targets = [rootEl, ...rootEl.querySelectorAll("*")];
    targets.forEach((el) => {
      el.style.setProperty("word-spacing", originalWordSpacing, "important");
      el.style.setProperty("letter-spacing", originalLetterSpacing, "important");
      el.style.setProperty("text-align", "left", "important");
      el.style.setProperty("text-justify", "none", "important");

      const display = window.getComputedStyle(el).display;
      if (display === "flex" || display === "inline-flex" || display === "grid" || display === "inline-grid") {
        el.style.setProperty("gap", "0px", "important");
        el.style.setProperty("justify-content", "flex-start", "important");
      }
    });
  }

  function getEffectiveZoom() {
    const htmlZoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || "1") || 1;
    const bodyZoom = parseFloat(window.getComputedStyle(document.body).zoom || "1") || 1;
    return htmlZoom * bodyZoom || 1;
  }

  function findSubtitleElement(section, titleEl) {
    const candidates = Array.from(
      section.querySelectorAll(".mbr-section-subtitle, .mbr-text, p, small, span, div")
    ).filter((el) => {
      if (el === titleEl || titleEl.contains(el) || el.contains(titleEl)) return false;
      if (el.closest(".mbr-section-title")) return false;
      const txt = (el.textContent || "").trim();
      if (!txt) return false;
      return (
        /(?:PST|PDT|UTC|GMT|EST|EDT|CST|CDT|MST|MDT|\d{1,2}:\d{2}|am|pm|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(
          txt
        ) || el.matches(".mbr-section-subtitle, .mbr-text")
      );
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
        topOffset = Math.round(overlap + 16);
      }
    }

    const leftOffset = window.innerWidth <= 768 ? 20 : 32;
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
    return window.innerWidth <= 768 ? 20 : 32;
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
        bottomOffset = Math.round(overlap + 16);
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
    titleContainer.style.setProperty("max-width", "min(620px, calc(100% - 64px))", "important");
    titleContainer.style.setProperty("margin", "0", "important");
    titleContainer.style.setProperty("text-align", "left", "important");
    titleContainer.style.setProperty("z-index", "5", "important");

    headerElement.style.setProperty("text-align", "left", "important");
    lockEvenSpacing(headerElement);
  }

  function placeSubtitleAtBottomRight() {
    if (!subtitleElement) return;
    const rightOffset = computeAlignedRightOffset();
    const bottomOffset = computeUpwardBottomOffset();

    subtitleElement.style.setProperty("position", "absolute", "important");
    subtitleElement.style.setProperty("right", `${rightOffset}px`, "important");
    subtitleElement.style.setProperty("bottom", `${bottomOffset}px`, "important");
    subtitleElement.style.setProperty("left", "auto", "important");
    subtitleElement.style.setProperty("top", "auto", "important");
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
  window.addEventListener("load", syncLayoutPositions);

  const headerObserver = new MutationObserver(() => {
    lockEvenSpacing(headerElement);
  });
  headerObserver.observe(headerElement, {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true
  });

  if (subtitleElement) {
    const subtitleObserver = new MutationObserver(placeSubtitleAtBottomRight);
    subtitleObserver.observe(subtitleElement, { childList: true, characterData: true, subtree: true });
  }
});
