/**
 * Rorabina Precision Animated Header Setting
 * - Leaves Title 2 completely untouched at its Mobirise-configured position and default font size.
 * - Places the animated hero title higher than center with left padding matching the right padding of the time string.
 * - Preserves natural multi-line wrapping and the granular word fade animation.
 * - Moves the timestamp subtitle to the bottom of the hero box while keeping its right-side alignment
 *   aligned with the inner right text edge of the rightmost visible feature card ("Travelogues...").
 * - Accounts for CSS zoom (e.g. zoom: 0.8) and horizontal carousel card offsets so alignment stays exact.
 * - Isolates the timestamp block from dynamic height/line changes in the animated hero title.
 * - Preserves dynamic date/time content managed by external scripts.
 */

document.addEventListener("DOMContentLoaded", function () {
  // Strict homepage check
  const path = window.location.pathname;
  if (!path.endsWith('index.html') && path !== '/' && path !== '') return;

  // Target the main header title
  const headerElement = document.querySelector(".mbr-section-title");
  if (!headerElement) return;

  const heroSection = headerElement.closest('section');
  if (!heroSection) return;

  const titleContainer =
    headerElement.closest('.mbr-col-md-10, .mbr-col-md-12, .col-12, .col-md-10, .col-md-8') || headerElement;

  // Ensure heroSection spans full height and acts as the positioning anchor
  if (window.getComputedStyle(heroSection).position === 'static') {
    heroSection.style.setProperty('position', 'relative', 'important');
  }

  // Inject CSS solely for the granular word fade animation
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

  // Measure the right edge of the inner text inside the "Travelogues..." card in unzoomed CSS px
  function computeAlignedRightOffset(heroRect) {
    const zoomScale = getZoomScale();
    const featuresSection = document.getElementById('features036-fq') || document.querySelector('section[class*="features036"]');

    if (featuresSection) {
      const paragraphs = Array.from(featuresSection.querySelectorAll('p, .mbr-text'));
      const travelogueP = paragraphs.find(p => p.textContent && p.textContent.includes('Travelogues uncovering hidden local'));
      if (travelogueP) {
        const pRect = travelogueP.getBoundingClientRect();
        // Only use travelogueP if its card is currently within the visible viewport bounds
        if (pRect.width > 0 && pRect.right <= heroRect.right + 4 && pRect.left >= heroRect.left - 4) {
          const cssDelta = (heroRect.right - pRect.right) / zoomScale;
          return Math.max(24, Math.round(cssDelta));
        }
      }

      // If the carousel is scrolled or on mobile, align to the rightmost visible card's inner text
      const visibleCards = Array.from(featuresSection.querySelectorAll('.item-wrapper, .card-wrapper, .card-box'))
        .map(card => card.querySelector('p, .mbr-text') || card)
        .filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right <= heroRect.right + 4 && r.left >= heroRect.left - 4;
        });

      if (visibleCards.length > 0) {
        const rightmostRight = Math.max(...visibleCards.map(el => el.getBoundingClientRect().right));
        const cssDelta = (heroRect.right - rightmostRight) / zoomScale;
        return Math.max(24, Math.round(cssDelta));
      }
    }

    // Fallback: match standard .container right edge + inner card padding (36px)
    const refContainer = (featuresSection && featuresSection.querySelector('.container')) || heroSection.querySelector('.container, .container-fluid');
    if (refContainer) {
      const cRect = refContainer.getBoundingClientRect();
      const cssDelta = (heroRect.right - cRect.right) / zoomScale;
      return Math.max(24, Math.round(cssDelta + 36));
    }

    return 48;
  }

  // Compute upward offset so the PST / timestamp line clears the bottom glass nav bar
  function computeUpwardBottomOffset() {
    const zoomScale = getZoomScale();
    const bottomBar =
      document.getElementById('split-bottom-nav-bar') ||
      document.getElementById('glass-bottom-nav-pill') ||
      document.getElementById('rorabina-bottom-glass-bar');
    if (bottomBar) {
      const barRect = bottomBar.getBoundingClientRect();
      if (barRect.height > 0) {
        const unzoomedHeight = barRect.height / zoomScale;
        return Math.max(115, Math.round(unzoomedHeight + 36));
      }
    }
    return 115;
  }

  // Compute top position higher than vertical center while clearing the top nav bar
  function computeAboveCenterTopOffset(heroRect) {
    const zoomScale = getZoomScale();
    const unscaledHeroHeight = heroRect.height / zoomScale;
    const topBar =
      document.getElementById('split-top-nav-bar') ||
      document.getElementById('glass-top-nav-pill') ||
      document.getElementById('rorabina-top-glass-bar');

    let minTopBelowBar = 110;
    if (topBar) {
      const barRect = topBar.getBoundingClientRect();
      if (barRect.bottom > 0) {
        const unzoomedBarBottom = (barRect.bottom - heroRect.top) / zoomScale;
        minTopBelowBar = Math.max(minTopBelowBar, Math.round(unzoomedBarBottom + 32));
      }
    }

    // ~28% down from top of the hero section (comfortably above the 50% vertical center)
    const aboveCenterTarget = Math.round(unscaledHeroHeight * 0.28);
    // Keep it safely above the halfway mark even on shorter screens
    const maxAllowedTop = Math.max(minTopBelowBar, Math.round(unscaledHeroHeight * 0.42));

    return Math.min(maxAllowedTop, Math.max(minTopBelowBar, aboveCenterTarget));
  }

  // Place title higher than center with left padding matching the time string's right padding
  function placeTitleHigherLeft() {
    const zoomScale = getZoomScale();
    const heroRect = heroSection.getBoundingClientRect();
    const leftOffset = computeAlignedRightOffset(heroRect);
    const topOffset = computeAboveCenterTopOffset(heroRect);
    const unscaledHeroWidth = heroRect.width / zoomScale;
    const maxTitleWidth = Math.max(320, Math.round(unscaledHeroWidth - leftOffset * 2));

    titleContainer.style.setProperty('position', 'absolute', 'important');
    titleContainer.style.setProperty('top', `${topOffset}px`, 'important');
    titleContainer.style.setProperty('left', `${leftOffset}px`, 'important');
    titleContainer.style.setProperty('right', 'auto', 'important');
    titleContainer.style.setProperty('bottom', 'auto', 'important');
    titleContainer.style.setProperty('width', 'auto', 'important');
    titleContainer.style.setProperty('max-width', `${maxTitleWidth}px`, 'important');
    titleContainer.style.setProperty('transform', 'none', 'important');
    titleContainer.style.setProperty('margin', '0', 'important');
    titleContainer.style.setProperty('padding', '0', 'important');
    titleContainer.style.setProperty('text-align', 'left', 'important');
    titleContainer.style.setProperty('z-index', '5', 'important');

    headerElement.style.setProperty('text-align', 'left', 'important');
    headerElement.style.setProperty('white-space', 'normal', 'important');
    headerElement.style.setProperty('margin', '0', 'important');
    headerElement.style.setProperty('word-spacing', 'normal', 'important');
    headerElement.style.setProperty('letter-spacing', 'normal', 'important');
  }

  // Anchor subtitle higher above the bottom of the hero box while keeping right-side alignment
  function placeSubtitleAtBottom() {
    const heroRect = heroSection.getBoundingClientRect();
    const rightOffset = computeAlignedRightOffset(heroRect);
    const bottomOffset = computeUpwardBottomOffset();
    const allElements = heroSection.querySelectorAll('*');

    allElements.forEach(el => {
      if (el.textContent && (el.textContent.includes('Site Last Updated') || el.textContent.includes('Rabina Standard Time'))) {
        if (!el.classList.contains('mbr-section-title') && !el.contains(headerElement) && !headerElement.contains(el)) {
          let targetBlock = el.closest('p') || el.closest('div') || el;
          if (!targetBlock.contains(headerElement)) {
            if (targetBlock.parentNode !== heroSection) {
              heroSection.appendChild(targetBlock);
            }
            targetBlock.style.setProperty('position', 'absolute', 'important');
            targetBlock.style.setProperty('right', `${rightOffset}px`, 'important');
            targetBlock.style.setProperty('left', 'auto', 'important');
            targetBlock.style.setProperty('top', 'auto', 'important');
            targetBlock.style.setProperty('bottom', `${bottomOffset}px`, 'important');
            targetBlock.style.setProperty('transform', 'none', 'important');
            targetBlock.style.setProperty('margin', '0', 'important');
            targetBlock.style.setProperty('text-align', 'right', 'important');
            targetBlock.style.setProperty('z-index', '5', 'important');
          }
        }
      }
    });
  }

  function syncHeroLayout() {
    placeTitleHigherLeft();
    placeSubtitleAtBottom();
  }

  window.addEventListener('load', function () {
    syncHeroLayout();
    requestAnimationFrame(syncHeroLayout);
    setTimeout(syncHeroLayout, 200);
  });
  window.addEventListener('resize', syncHeroLayout);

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
      let chunk = activeSentence[i];
      let textContent = chunk.bold ? `<span style="font-weight: bold;">${chunk.text}</span>` : chunk.text;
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
      placeTitleHigherLeft();
      currentChunkIndex++;
      setTimeout(runAnimation, 1400);
    } else {
      setTimeout(() => {
        headerElement.style.opacity = "0";
        setTimeout(() => {
          currentChunkIndex = 0;
          currentSentenceIndex = currentSentenceIndex === 0 ? 1 : 0;
          const nextSentence = currentSentenceIndex === 0 ? sentence1 : sentence2;
          headerElement.innerHTML = nextSentence[0].bold ? `<span style="font-weight: bold;">${nextSentence[0].text}</span>` : nextSentence[0].text;
          placeTitleHigherLeft();
          headerElement.style.opacity = "1";
          currentChunkIndex = 1;
          setTimeout(runAnimation, 1400);
        }, 500);
      }, 4500);
    }
  }

  // Initialize starting state and layout placement immediately
  currentSentenceIndex = 0;
  currentChunkIndex = 0;
  headerElement.style.opacity = "1";
  syncHeroLayout();
  runAnimation();
});
