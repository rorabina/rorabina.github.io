/**
 * Rorabina Precision Animated Header Setting
 * - Targets the hero title inside #header15-kb / section.header15 on the homepage.
 * - Preserves a subtle top clearance above the title so it stays clear of the top nav bar.
 * - Follows natural line wrapping (single line on wide screens, multi-line on narrow screens).
 * - Preserves Mobirise's original font styling and bold vs. non-bold chunk styling across both sentences.
 * - Keeps the "Explore More" section heading centered across viewports.
 * - Leaves date/time text in its original layout without moving it to the bottom right.
 */
document.addEventListener("DOMContentLoaded", function () {
  // Strict homepage check
  const path = window.location.pathname;
  if (!path.endsWith("index.html") && path !== "/" && path !== "") return;

  // Target the updated hero section and its title element
  const heroSection =
    document.getElementById("header15-kb") ||
    document.querySelector("section.header15") ||
    document.querySelector("section");
  if (!heroSection) return;

  const headerElement =
    heroSection.querySelector("h1, h2, .mbr-section-title") ||
    document.querySelector(".mbr-section-title");
  if (!headerElement) return;

  if (window.getComputedStyle(heroSection).position === "static") {
    heroSection.style.position = "relative";
  }

  function applyTopClearance() {
    const computedStyle = window.getComputedStyle(headerElement);
    const fontSizePx = parseFloat(computedStyle.fontSize) || 32;
    const lineHeightPx = parseFloat(computedStyle.lineHeight) || fontSizePx * 1.2;
    // Trim from a full line (1.0x) to a subtle buffer (0.35x) so it doesn't look like an extra line
    const clearancePx = Math.round(lineHeightPx * 0.35);
    headerElement.style.setProperty("margin-top", `${clearancePx}px`, "important");
  }

  if (!document.getElementById("rorabina-word-fade-style")) {
    const style = document.createElement("style");
    style.id = "rorabina-word-fade-style";
    style.textContent = `
      @keyframes fadeInNewWord {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .rorabina-new-word {
        display: inline;
        vertical-align: baseline;
        animation: fadeInNewWord 0.6s ease-out forwards;
      }
    `;
    document.head.appendChild(style);
  }

  function centerExploreMoreSection() {
    const allSections = Array.from(document.querySelectorAll("section"));
    const exploreHeading = allSections
      .filter((sec) => sec !== heroSection)
      .flatMap((sec) => Array.from(sec.querySelectorAll("h1, h2, h3, h4, .mbr-section-title")))
      .find((el) => (el.textContent || "").trim().toLowerCase() === "explore more");

    if (!exploreHeading) return;
    const exploreSection = exploreHeading.closest("section");
    if (exploreSection) {
      exploreSection.style.setProperty("margin-left", "auto", "important");
      exploreSection.style.setProperty("margin-right", "auto", "important");
    }

    exploreHeading.style.setProperty("text-align", "center", "important");
    exploreHeading.style.setProperty("margin-left", "auto", "important");
    exploreHeading.style.setProperty("margin-right", "auto", "important");
    exploreHeading.style.setProperty("width", "100%", "important");

    const headingWrapper = exploreHeading.closest(
      '.col-12, .content-head, .mbr-section-head, [class*="col-"]'
    );
    if (headingWrapper && !headingWrapper.querySelector(".card, .item-wrapper")) {
      headingWrapper.style.setProperty("margin-left", "auto", "important");
      headingWrapper.style.setProperty("margin-right", "auto", "important");
      headingWrapper.style.setProperty("text-align", "center", "important");
    }
  }

  const sentence1 = [
    { text: "A central space for ideas,", bold: true },
    { text: " media,", bold: false },
    { text: " and projects.", bold: false }
  ];

  const sentence2 = [
    { text: "Exploring design,", bold: true },
    { text: " technology,", bold: false },
    { text: " and the big picture.", bold: false }
  ];

  let currentSentenceIndex = 0;
  let currentChunkIndex = 0;

  function reserveWrappedHeight() {
    applyTopClearance();
    const currentWidth = headerElement.getBoundingClientRect().width;
    if (currentWidth <= 0) return;

    const full1 = sentence1
      .map((c) => (c.bold ? `<strong>${c.text}</strong>` : c.text))
      .join("");
    const full2 = sentence2
      .map((c) => (c.bold ? `<strong>${c.text}</strong>` : c.text))
      .join("");

    const probe = headerElement.cloneNode(false);
    probe.removeAttribute("id");
    probe.style.position = "fixed";
    probe.style.visibility = "hidden";
    probe.style.pointerEvents = "none";
    probe.style.left = "-9999px";
    probe.style.top = "0";
    probe.style.marginTop = "0";
    probe.style.width = `${currentWidth}px`;
    probe.style.minHeight = "0";
    probe.style.height = "auto";
    probe.innerHTML = full1;
    document.body.appendChild(probe);
    const h1 = probe.getBoundingClientRect().height;
    probe.innerHTML = full2;
    const h2 = probe.getBoundingClientRect().height;
    document.body.removeChild(probe);

    const stableMinHeight = Math.ceil(Math.max(h1, h2));
    if (stableMinHeight > 0) {
      headerElement.style.setProperty("min-height", `${stableMinHeight}px`, "important");
    }
  }

  function syncHeroElements() {
    reserveWrappedHeight();
    centerExploreMoreSection();
  }

  window.addEventListener("load", syncHeroElements);
  window.addEventListener("resize", syncHeroElements);
  window.addEventListener("pageshow", syncHeroElements);

  function renderSentenceWithGranularFade(activeSentence, chunkIndex) {
    let html = "";
    for (let i = 0; i <= chunkIndex; i++) {
      const chunk = activeSentence[i];
      const textContent = chunk.bold
        ? `<span style="font-weight: bold;">${chunk.text}</span>`
        : chunk.text;
      if (i === chunkIndex && chunkIndex > 0) {
        html += `<span class="rorabina-new-word">${textContent}</span>`;
      } else {
        html += textContent;
      }
    }
    return html;
  }

  function runAnimation() {
    reserveWrappedHeight();
    const activeSentence = currentSentenceIndex === 0 ? sentence1 : sentence2;

    if (currentChunkIndex < activeSentence.length) {
      headerElement.innerHTML = renderSentenceWithGranularFade(
        activeSentence,
        currentChunkIndex
      );
      currentChunkIndex++;
      setTimeout(runAnimation, 1400);
    } else {
      setTimeout(() => {
        headerElement.style.opacity = "0";
        setTimeout(() => {
          currentChunkIndex = 0;
          currentSentenceIndex = currentSentenceIndex === 0 ? 1 : 0;
          const nextSentence = currentSentenceIndex === 0 ? sentence1 : sentence2;
          headerElement.innerHTML = nextSentence[0].bold
            ? `<span style="font-weight: bold;">${nextSentence[0].text}</span>`
            : nextSentence[0].text;
          reserveWrappedHeight();
          headerElement.style.opacity = "1";
          currentChunkIndex = 1;
          setTimeout(runAnimation, 1400);
        }, 500);
      }, 4500);
    }
  }

  currentSentenceIndex = 0;
  currentChunkIndex = 0;
  headerElement.style.opacity = "1";
  runAnimation();
});