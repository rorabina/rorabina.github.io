/**
 * Rorabina Precision Animated Header Setting
 * - Targets the hero title inside #header15-kb / section.header15 on the homepage.
 * - Follows natural line wrapping (single line on wide Windows screens, multi-line on narrow Android screens).
 * - Preserves bold vs. non-bold chunk styling across both sentences.
 * - Keeps the "Explore More" section heading centered across viewports.
 * - Anchors the timestamp subtitle near the bottom of the hero box while respecting horizontal bounds.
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

  function isAndroidPortrait() {
    return window.innerHeight > window.innerWidth && window.innerWidth <= 991.98;
  }

  function computeAlignedRightOffset(heroRect) {
    const featuresSection =
      document.getElementById("features036-fq") ||
      document.querySelector('section[class*="features036"]');

    if (featuresSection) {
      const paragraphs = Array.from(featuresSection.querySelectorAll("p, .mbr-text"));
      const travelogueP = paragraphs.find(
        (p) => p.textContent && p.textContent.includes("Travelogues uncovering hidden local")
      );
      if (travelogueP) {
        const pRect = travelogueP.getBoundingClientRect();
        if (
          pRect.width > 0 &&
          pRect.right <= heroRect.right + 4 &&
          pRect.left >= heroRect.left - 4
        ) {
          return Math.max(24, Math.round(heroRect.right - pRect.right));
        }
      }

      const visibleCards = Array.from(
        featuresSection.querySelectorAll(".item-wrapper, .card-wrapper, .card-box")
      )
        .map((card) => card.querySelector("p, .mbr-text") || card)
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right <= heroRect.right + 4 && r.left >= heroRect.left - 4;
        });

      if (visibleCards.length > 0) {
        const rightmostRight = Math.max(
          ...visibleCards.map((el) => el.getBoundingClientRect().right)
        );
        return Math.max(24, Math.round(heroRect.right - rightmostRight));
      }
    }

    const refContainer =
      (featuresSection && featuresSection.querySelector(".container")) ||
      heroSection.querySelector(".container, .container-fluid");
    if (refContainer) {
      const cRect = refContainer.getBoundingClientRect();
      return Math.max(24, Math.round(heroRect.right - cRect.right + 36));
    }

    return 48;
  }

  function computeUpwardBottomOffset(heroRect) {
    const bottomBar =
      document.getElementById("split-bottom-nav-bar") ||
      document.getElementById("glass-bottom-nav-pill") ||
      document.getElementById("rorabina-bottom-glass-bar");

    if (bottomBar) {
      const barRect = bottomBar.getBoundingClientRect();
      if (barRect.height > 0) {
        if (heroRect && heroRect.bottom > 0) {
          const gapFromHeroBottom = heroRect.bottom - barRect.top;
          return Math.max(
            115,
            Math.round(gapFromHeroBottom + 14),
            Math.round(barRect.height + 28)
          );
        }
        return Math.max(115, Math.round(barRect.height + 36));
      }
    }
    return 115;
  }

  function placeSubtitleAtBottom() {
    const heroRect = heroSection.getBoundingClientRect();
    const rightOffset = computeAlignedRightOffset(heroRect);
    const bottomOffset = computeUpwardBottomOffset(heroRect);
    const maxWidth = Math.max(220, Math.round(heroRect.width - rightOffset * 2));

    heroSection.style.setProperty("overflow-x", "clip", "important");
    document.documentElement.style.setProperty("overflow-x", "clip", "important");
    document.body.style.setProperty("overflow-x", "clip", "important");

    const allElements = heroSection.querySelectorAll("*");
    allElements.forEach((el) => {
      if (
        el.textContent &&
        (el.textContent.includes("Site Last Updated") ||
          el.textContent.includes("Rabina Standard Time"))
      ) {
        if (
          !el.classList.contains("mbr-section-title") &&
          !el.contains(headerElement) &&
          !headerElement.contains(el)
        ) {
          const targetBlock = el.closest("p") || el.closest("div") || el;
          if (!targetBlock.contains(headerElement)) {
            if (targetBlock.parentNode !== heroSection) {
              heroSection.appendChild(targetBlock);
            }
            targetBlock.style.setProperty("position", "absolute", "important");
            targetBlock.style.setProperty("right", `${rightOffset}px`, "important");
            targetBlock.style.setProperty("left", "auto", "important");
            targetBlock.style.setProperty("top", "auto", "important");
            targetBlock.style.setProperty("bottom", `${bottomOffset}px`, "important");
            targetBlock.style.setProperty("max-width", `${maxWidth}px`, "important");
            targetBlock.style.setProperty("transform", "none", "important");
            targetBlock.style.setProperty("margin", "0", "important");
            targetBlock.style.setProperty("z-index", "5", "important");
          }
        }
      }
    });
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
  let lockedTopPx = null;
  let lockedLeftPx = null;

  function lockVerticalBaseline() {
    const parentEl = headerElement.parentElement;
    if (!parentEl) return;

    const heroRect = heroSection.getBoundingClientRect();
    const matchingPadding = computeAlignedRightOffset(heroRect);
    const portraitMode = isAndroidPortrait();

    const currentWidth = headerElement.getBoundingClientRect().width;
    if (currentWidth > 0) {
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

    const pRect = parentEl.getBoundingClientRect();
    const hRect = headerElement.getBoundingClientRect();

    if (lockedTopPx === null) {
      const baseTop = Math.round(hRect.top - pRect.top);
      const upwardNudge = portraitMode ? 24 : 38;
      lockedTopPx = Math.max(12, baseTop - upwardNudge);
    }

    headerElement.style.setProperty("position", "relative", "important");
    headerElement.style.setProperty("top", `${lockedTopPx}px`, "important");

    if (portraitMode) {
      const desiredHeroLeft = heroRect.left + matchingPadding;
      const localLeft = Math.round(desiredHeroLeft - pRect.left);
      lockedLeftPx = Math.min(localLeft, localLeft - 8);
      headerElement.style.setProperty("left", `${lockedLeftPx}px`, "important");
    } else {
      headerElement.style.removeProperty("left");
    }
  }

  function syncHeroElements() {
    placeSubtitleAtBottom();
    lockVerticalBaseline();
    centerExploreMoreSection();
  }

  function resyncHeroOnReturn() {
    lockedTopPx = null;
    lockedLeftPx = null;
    syncHeroElements();
    requestAnimationFrame(syncHeroElements);
    setTimeout(syncHeroElements, 180);
  }

  window.addEventListener("load", resyncHeroOnReturn);
  window.addEventListener("resize", resyncHeroOnReturn);
  window.addEventListener("pageshow", resyncHeroOnReturn);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      resyncHeroOnReturn();
    }
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resyncHeroOnReturn);
    window.visualViewport.addEventListener("scroll", placeSubtitleAtBottom);
  }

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
    lockVerticalBaseline();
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
          lockVerticalBaseline();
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
