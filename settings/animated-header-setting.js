/**
 * Rorabina Precision Animated Header Setting
 * - Leaves Title 2 completely untouched at its Mobirise-configured position and default font size.
 * - Keeps horizontal alignment fixed and locks vertical top baseline so earlier lines never shift upward
 *   when a new line appears below them.
 * - Keeps Android portrait mode at its current working setting.
 * - Reverts Android landscape mode back to its pre-update x and y coordinates.
 * - On wide view, moves the animated header slightly left and matches its left padding to the right
 *   padding of the time string.
 * - Moves the timestamp subtitle to the bottom of the hero box while keeping its right-side alignment
 *   aligned with the inner right text edge of the rightmost visible feature card ("Travelogues...").
 * - Accounts for CSS zoom (e.g. zoom: 0.8) and horizontal carousel card offsets so alignment stays exact.
 * - Isolates the timestamp block from dynamic height/line changes in the animated hero title.
 * - Preserves dynamic date/time content managed by external scripts.
 * - Granular word fade animation with full crossfade between sentence loops.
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

  // Ensure heroSection spans full height and acts as the bottom positioning anchor
  if (window.getComputedStyle(heroSection).position === 'static') {
    heroSection.style.position = 'relative';
  }

  // Lock fixed horizontal alignment and prevent vertical line-shift when new words/lines render
  headerElement.style.setProperty('text-align', 'left', 'important');
  headerElement.style.setProperty('padding-left', '0px', 'important');
  if (headerElement.parentElement) {
    headerElement.parentElement.style.setProperty('text-align', 'left', 'important');
  }

  // Inject CSS solely for the granular word fade animation with stable inline baseline
  if (!document.getElementById("rorabina-word-fade-style")) {
    const style = document.createElement("style");
    style.id = "rorabina-word-fade-style";
    style.innerHTML = `
      .mbr-section-title {
        text-align: left !important;
      }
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

  function isAndroidPortrait() {
    return window.innerHeight > window.innerWidth && window.innerWidth <= 991.98;
  }

  function isAndroidLandscape() {
    return window.innerWidth > window.innerHeight && window.innerWidth <= 991.98;
  }

  // Measure the right edge of the inner text inside the "Travelogues..." card in unzoomed CSS px
  function computeAlignedRightOffset(heroRect) {
    const zoomScale = parseFloat(window.getComputedStyle(document.documentElement).zoom) || 1;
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
    const zoomScale = parseFloat(window.getComputedStyle(document.documentElement).zoom) || 1;
    const bottomBar = document.getElementById('glass-bottom-nav-pill') || document.getElementById('rorabina-bottom-glass-bar');
    if (bottomBar) {
      const barRect = bottomBar.getBoundingClientRect();
      if (barRect.height > 0) {
        const unzoomedHeight = barRect.height / zoomScale;
        return Math.max(115, Math.round(unzoomedHeight + 36));
      }
    }
    return 115;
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
            targetBlock.style.setProperty('z-index', '5', 'important');
          }
        }
      }
    });
  }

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
  let lockedTopPx = null;
  let lockedLeftPx = null;

  function lockVerticalBaseline() {
    const zoomScale = parseFloat(window.getComputedStyle(document.documentElement).zoom) || 1;
    const parentEl = headerElement.parentElement;
    if (!parentEl) return;

    const heroRect = heroSection.getBoundingClientRect();
    const matchingPadding = computeAlignedRightOffset(heroRect);
    const portraitMode = isAndroidPortrait();
    const landscapeMode = isAndroidLandscape();

    // Measure full multi-line height of both sentences so height never jumps as lines wrap
    const full1 = sentence1.map(c => (c.bold ? `<strong>${c.text}</strong>` : c.text)).join("");
    const full2 = sentence2.map(c => (c.bold ? `<strong>${c.text}</strong>` : c.text)).join("");

    const probe = headerElement.cloneNode(false);
    probe.style.position = 'fixed';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    probe.style.left = '-9999px';
    probe.style.top = '0';
    probe.style.width = `${headerElement.getBoundingClientRect().width / zoomScale}px`;
    probe.style.minHeight = '0';
    probe.style.height = 'auto';

    probe.innerHTML = full1;
    document.body.appendChild(probe);
    const h1 = probe.getBoundingClientRect().height / zoomScale;

    probe.innerHTML = full2;
    const h2 = probe.getBoundingClientRect().height / zoomScale;
    document.body.removeChild(probe);

    const stableMinHeight = Math.ceil(Math.max(h1, h2));
    if (stableMinHeight > 0) {
      headerElement.style.setProperty('min-height', `${stableMinHeight}px`, 'important');
    }

    const pRect = parentEl.getBoundingClientRect();
    const hRect = headerElement.getBoundingClientRect();
    const baseTop = Math.round((hRect.top - pRect.top) / zoomScale);
    const parentPadLeft = parseFloat(window.getComputedStyle(parentEl).paddingLeft) || 0;
    const desiredHeroLeft = heroRect.left + matchingPadding * zoomScale;
    const localLeft = Math.round((desiredHeroLeft - pRect.left - parentPadLeft) / zoomScale);

    if (lockedTopPx === null) {
      if (portraitMode || landscapeMode) {
        // Android portrait keeps current setting; Android landscape reverts to pre-update y baseline
        lockedTopPx = baseTop;
      } else {
        // Windows wide view: gentle upward adjustment without going too far to the top
        lockedTopPx = baseTop - 10;
      }
    }

    if (portraitMode) {
      // Keep Android portrait setting intact
      lockedLeftPx = Math.min(localLeft, localLeft - 8);
    } else if (landscapeMode) {
      // Revert Android landscape x setting back to pre-update baseline
      lockedLeftPx = Math.round((desiredHeroLeft - pRect.left) / zoomScale);
    } else {
      // Wide view: nudge slightly left so left padding matches the right padding of the time string
      lockedLeftPx = localLeft - 12;
    }

    headerElement.style.setProperty('position', 'relative', 'important');
    headerElement.style.setProperty('top', `${lockedTopPx}px`, 'important');
    headerElement.style.setProperty('left', `${lockedLeftPx}px`, 'important');
  }

  function syncHeroElements() {
    placeSubtitleAtBottom();
    lockVerticalBaseline();
  }

  window.addEventListener('load', function () {
    lockedTopPx = null;
    syncHeroElements();
    requestAnimationFrame(syncHeroElements);
    setTimeout(syncHeroElements, 200);
  });
  window.addEventListener('resize', function () {
    lockedTopPx = null;
    syncHeroElements();
  });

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
    lockVerticalBaseline();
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
          headerElement.innerHTML = nextSentence[0].bold ? `<span style="font-weight: bold;">${nextSentence[0].text}</span>` : nextSentence[0].text;
          lockVerticalBaseline();
          headerElement.style.opacity = "1";
          currentChunkIndex = 1;
          setTimeout(runAnimation, 1400);
        }, 500);
      }, 4500);
    }
  }

  // Initialize starting state immediately
  currentSentenceIndex = 0;
  currentChunkIndex = 0;
  headerElement.style.opacity = "1";
  runAnimation();
});
