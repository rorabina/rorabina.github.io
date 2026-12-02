/**
 * Rorabina Hero Title Animation & Bottom-Right Timestamp Placement
 * - Animates .mbr-section-title in place without modifying its x or y coordinates.
 * - Places the hero timestamp/clock text at the bottom-right of the hero section,
 *   accounting for CSS zoom and bottom navbar clearance.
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

  if (!document.getElementById("rorabina-word-fade-style")) {
    const style = document.createElement("style");
    style.id = "rorabina-word-fade-style";
    style.innerHTML = `
      @keyframes fadeInNewWord {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .rorabina-new-word {
        display: inline-block;
        animation: fadeInNewWord 0.6s ease-out forwards;
        word-spacing: normal;
        letter-spacing: normal;
      }
    `;
    document.head.appendChild(style);
  }

  function getZoomScale() {
    return parseFloat(window.getComputedStyle(document.documentElement).zoom) || 1;
  }

  function placeHeroTimeBottomRight() {
    const zoom = getZoomScale();
    const heroRect = heroSection.getBoundingClientRect();
    const rightOffset = window.innerWidth <= 991.98 ? 20 : 36;
    const bottomBar =
      document.getElementById("split-bottom-nav-bar") ||
      document.getElementById("glass-bottom-nav-pill") ||
      document.getElementById("rorabina-bottom-glass-bar");
    const barHeight = bottomBar ? bottomBar.getBoundingClientRect().height / zoom : 78;
    const bottomOffset = Math.max(105, Math.round(barHeight + 32));
    const maxWidth = Math.max(260, Math.round(heroRect.width / zoom - rightOffset * 2));

    const candidates = Array.from(
      heroSection.querySelectorAll("h5.mbr-section-subtitle, .mbr-section-subtitle, .pst-live-clock, p, div, span")
    ).filter((el) => {
      if (el === headerElement || headerElement.contains(el) || el.contains(headerElement)) return false;
      const txt = (el.textContent || "").trim();
      if (!txt) return false;
      return /(?:Site Last Updated|Rabina Standard Time|PST|UTC\+8)/i.test(txt);
    });

    const leafTimeEl = candidates.find(
      (el) => !candidates.some((other) => other !== el && el.contains(other))
    );
    if (!leafTimeEl) return;

    const targetBlock = leafTimeEl.closest("h5, p") || leafTimeEl;
    if (targetBlock.parentNode && targetBlock.parentNode !== heroSection) {
      heroSection.appendChild(targetBlock);
    }

    targetBlock.style.setProperty("position", "absolute", "important");
    targetBlock.style.setProperty("right", `${rightOffset}px`, "important");
    targetBlock.style.setProperty("bottom", `${bottomOffset}px`, "important");
    targetBlock.style.setProperty("left", "auto", "important");
    targetBlock.style.setProperty("top", "auto", "important");
    targetBlock.style.setProperty("max-width", `${maxWidth}px`, "important");
    targetBlock.style.setProperty("margin", "0", "important");
    targetBlock.style.setProperty("transform", "none", "important");
    targetBlock.style.setProperty("text-align", "right", "important");
    targetBlock.style.setProperty("z-index", "5", "important");
  }

  window.addEventListener("load", () => {
    placeHeroTimeBottomRight();
    requestAnimationFrame(placeHeroTimeBottomRight);
    setTimeout(placeHeroTimeBottomRight, 200);
  });
  window.addEventListener("resize", placeHeroTimeBottomRight);
  placeHeroTimeBottomRight();

  const sentence1 = [
    { text: "A central space for ideas, ", bold: true },
    { text: "media, ", bold: false },
    { text: "and projects.", bold: false }
  ];

  const sentence2 = [
    { text: "Exploring design, ", bold: true },
    { text: "technology, ", bold: false },
    { text: "and the big picture.", bold: false }
  ];

  let currentSentenceIndex = 0;
  let currentChunkIndex = 0;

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
    const activeSentence = currentSentenceIndex === 0 ? sentence1 : sentence2;
    if (currentChunkIndex < activeSentence.length) {
      headerElement.innerHTML = renderSentenceWithGranularFade(activeSentence, currentChunkIndex);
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
