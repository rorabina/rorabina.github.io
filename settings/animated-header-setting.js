/**
 * Rorabina Animated Header Setting
 * - Places the hero title cleanly at top-left, diagonally opposite the bottom-right subtitle.
 * - Keeps the bottom-right subtitle at its current position without crushing text.
 * - Runs a smooth word-by-word fade/crossfade animation while preserving even word spacing.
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
    titleContainer.style.setProperty("width", "auto", "important");
    titleContainer.style.setProperty("max-width", `${maxTitleWidth}px`, "important");
    titleContainer.style.setProperty("margin", "0", "important");
    titleContainer.style.setProperty("text-align", "left", "important");
    titleContainer.style.setProperty("z-index", "5", "important");

    headerElement.style.setProperty("text-align", "left", "important");
    headerElement.style.setProperty("word-spacing", "normal", "important");
    headerElement.style.setProperty("letter-spacing", "normal", "important");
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

  function startWordFadeAnimation(el) {
    if (el.dataset.rorabinaWordAnimInit === "true") return;
    el.dataset.rorabinaWordAnimInit = "true";

    const originalText = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (!originalText) return;

    if (!document.getElementById("rorabina-hero-word-anim-style")) {
      const style = document.createElement("style");
      style.id = "rorabina-hero-word-anim-style";
      style.textContent = `
        .rorabina-hero-word {
          display: inline;
          opacity: 1;
          transition: opacity 0.45s ease;
          word-spacing: normal !important;
          letter-spacing: normal !important;
        }
        .rorabina-hero-word.is-fading-out {
          opacity: 0.15;
        }
      `;
      document.head.appendChild(style);
    }

    const words = originalText.split(" ");
    el.textContent = "";
    const wordSpans = [];

    words.forEach((word, idx) => {
      const span = document.createElement("span");
      span.className = "rorabina-hero-word";
      span.textContent = word;
      el.appendChild(span);
      wordSpans.push(span);

      if (idx < words.length - 1) {
        el.appendChild(document.createTextNode(" "));
      }
    });

    function runCycle() {
      wordSpans.forEach((span, index) => {
        setTimeout(() => {
          span.classList.add("is-fading-out");
          setTimeout(() => {
            span.classList.remove("is-fading-out");
          }, 420);
        }, index * 110);
      });
    }

    setTimeout(runCycle, 900);
    setInterval(runCycle, Math.max(4200, words.length * 110 + 2600));
  }

  function syncLayoutPositions() {
    placeTitleAtTopLeft();
    placeSubtitleAtBottomRight();
  }

  startWordFadeAnimation(headerElement);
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
