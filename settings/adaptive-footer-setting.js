// Standalone Web Setting: Adaptive Footer, section.display-7 Color Sync & Bottom Bar Spacer
(function applyAdaptiveFooterSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'adaptive-footer-setting-styles';
  const BELOW_BLOCK_ID = 'adaptive-below-display7-block';
  const DARK_CLASS = window.rorabinaDarkMode?.DARK_CLASS || 'rorabina-dark-active';

  const isDarkModeActive = () =>
    document.documentElement.classList.contains(DARK_CLASS) ||
    document.body?.classList?.contains(DARK_CLASS);

  const isTransparent = (bg) => {
    if (!bg || bg === 'transparent' || bg === 'initial' || bg === 'inherit') return true;
    const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*([\d.]+)\s*)?\)/i);
    return Boolean(m && m[1] !== undefined && parseFloat(m[1]) === 0);
  };

  function resolveElementBackground(el) {
    if (!el) return '';
    const nodes = [el, ...Array.from(el.querySelectorAll('*')).reverse()];
    for (const node of nodes) {
      if (node.id === BELOW_BLOCK_ID) continue;
      if (node.id === 'rorabina-bottom-glass-bar' || node.closest('#rorabina-bottom-glass-bar')) continue;
      if (node.id === 'rorabina-top-glass-bar' || node.closest('#rorabina-top-glass-bar')) continue;
      if (node.id === 'glass-bottom-nav-pill' || node.closest('#glass-bottom-nav-pill')) continue;
      if (node.id === 'glass-top-nav-pill' || node.closest('#glass-top-nav-pill')) continue;
      const bg = window.getComputedStyle(node).backgroundColor;
      if (!isTransparent(bg)) return bg;
    }

    const bgShorthand = window.getComputedStyle(el).background || '';
    const rgbMatch = bgShorthand.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)/i);
    if (rgbMatch && !isTransparent(rgbMatch[0])) return rgbMatch[0];

    const hexMatch = bgShorthand.match(/#[0-9a-f]{3,8}\b/i);
    if (hexMatch) return hexMatch[0];

    return '';
  }

  function findTargetBackgroundColor(display7, footerEl) {
    if (isDarkModeActive()) return '#000000';

    const contentSections = Array.from(document.querySelectorAll('section, footer, main > div')).filter((el) => {
      if (el === display7 || el.id === BELOW_BLOCK_ID) return false;
      if (el.closest('section[class*="menu"]')) return false;
      if (
        el.id === 'rorabina-top-glass-bar' ||
        el.id === 'rorabina-bottom-glass-bar' ||
        el.id === 'glass-top-nav-pill' ||
        el.id === 'glass-bottom-nav-pill'
      ) return false;
      if (el.id === 'scrollToTop' || el.classList.contains('scrollToTop')) return false;
      if (el.querySelector && el.querySelector('a[href*="mobirise.com"]')) return false;
      const rect = el.getBoundingClientRect();
      return rect.height > 16;
    });

    for (let i = contentSections.length - 1; i >= 0; i--) {
      const resolved = resolveElementBackground(contentSections[i]);
      if (resolved) return resolved;
    }

    let prev = footerEl ? footerEl.previousElementSibling : display7?.previousElementSibling;
    while (prev) {
      const tag = prev.tagName ? prev.tagName.toLowerCase() : '';
      const skip =
        tag === 'script' ||
        tag === 'style' ||
        prev.id === BELOW_BLOCK_ID ||
        prev.id === 'scrollToTop' ||
        prev.classList.contains('scrollToTop') ||
        prev.classList.contains('display-7') ||
        prev.closest?.('section[class*="menu"]');
      if (!skip && prev.offsetHeight > 0) {
        const resolved = resolveElementBackground(prev);
        if (resolved) return resolved;
      }
      prev = prev.previousElementSibling;
    }

    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    return !isTransparent(bodyBg) ? bodyBg : '#000000';
  }

  function getBottomClearanceHeight() {
    const bottomPill = document.getElementById('glass-bottom-nav-pill') || document.getElementById('rorabina-bottom-glass-bar');
    if (bottomPill) {
      const rect = bottomPill.getBoundingClientRect();
      if (rect.height > 0) {
        const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
        const barHeight = Math.round(rect.height / zoom);
        return Math.max(108, barHeight + 44);
      }
    }
    return window.innerWidth <= 991.98 ? 116 : 108;
  }

  function ensureBlockBelowDisplay7(display7, targetBg) {
    if (!display7 || !display7.parentNode) return;

    let belowBlock = document.getElementById(BELOW_BLOCK_ID);
    if (!belowBlock) {
      belowBlock = document.createElement('section');
      belowBlock.id = BELOW_BLOCK_ID;
      belowBlock.setAttribute('aria-hidden', 'true');
    }

    if (display7.nextElementSibling !== belowBlock) {
      display7.insertAdjacentElement('afterend', belowBlock);
    }

    const clearance = getBottomClearanceHeight();
    belowBlock.style.setProperty('display', 'block', 'important');
    belowBlock.style.setProperty('width', '100%', 'important');
    belowBlock.style.setProperty('height', `${clearance}px`, 'important');
    belowBlock.style.setProperty('min-height', `${clearance}px`, 'important');
    belowBlock.style.setProperty('margin', '0', 'important');
    belowBlock.style.setProperty('padding', '0', 'important');
    belowBlock.style.setProperty('border', 'none', 'important');
    belowBlock.style.setProperty('transition', 'none', 'important');
    belowBlock.style.setProperty('background', targetBg, 'important');
    belowBlock.style.setProperty('background-color', targetBg, 'important');
    belowBlock.style.setProperty('background-image', 'none', 'important');
  }

  function syncFooterAndDisplay7() {
    const display7 = document.querySelector('section.display-7');
    const footerEl =
      document.querySelector('section#footer, footer, .footer, section[class*="footer"]') ||
      (display7 ? display7.previousElementSibling : null);

    const targetBg = findTargetBackgroundColor(display7, footerEl);
    const probe = footerEl?.querySelector('p, span, a, li, div') || footerEl;
    const fs = probe ? window.getComputedStyle(probe).fontSize : '';
    const clearance = getBottomClearanceHeight();

    let tag = document.getElementById(STYLE_ID);
    if (!tag) {
      tag = document.createElement('style');
      tag.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(tag);
    }

    tag.textContent = `
      html,
      body {
        background-color: ${targetBg} !important;
      }

      section#footer,
      footer,
      .footer,
      section[class*="footer"],
      section#footer > div,
      footer > div,
      .footer > div,
      section[class*="footer"] > div,
      section.display-7,
      section.display-7 > div,
      section.display-7 .container,
      section.display-7 .container-fluid,
      section.display-7 .row,
      section.display-7 [class*="col-"],
      section.display-7 [class*="mbr-"],
      #${BELOW_BLOCK_ID} {
        background: ${targetBg} !important;
        background-color: ${targetBg} !important;
        background-image: none !important;
        transition: none !important;
      }

      html.${DARK_CLASS} section.display-7,
      html.${DARK_CLASS} section.display-7 > div,
      html.${DARK_CLASS} section.display-7 .container,
      html.${DARK_CLASS} section.display-7 .container-fluid,
      html.${DARK_CLASS} section.display-7 .row,
      html.${DARK_CLASS} section.display-7 [class*="col-"],
      html.${DARK_CLASS} section.display-7 [class*="mbr-"],
      html.${DARK_CLASS} #${BELOW_BLOCK_ID} {
        background: #000000 !important;
        background-color: #000000 !important;
        background-image: none !important;
        transition: none !important;
      }

      section.display-7 {
        position: relative !important;
        z-index: 1 !important;
        padding-bottom: 16px !important;
      }

      #${BELOW_BLOCK_ID} {
        display: block !important;
        width: 100% !important;
        height: ${clearance}px !important;
        min-height: ${clearance}px !important;
      }

      section.display-7,
      section.display-7 * {
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
      }

      section.display-7 a,
      section.display-7 a * {
        ${fs ? `font-size: ${fs} !important;` : ''}
        background: transparent !important;
        background-color: transparent !important;
        opacity: 1 !important;
        visibility: visible !important;
        display: inline-block !important;
      }
    `;

    ensureBlockBelowDisplay7(display7, targetBg);
  }

  let debounceTimer = null;
  function scheduleSync() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(syncFooterAndDisplay7, 60);
  }

  // Run immediately on load/execution
  syncFooterAndDisplay7();

  // Sync immediately whenever <html> dark-mode class or theme attributes change
  const htmlObserver = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    syncFooterAndDisplay7();
  });
  htmlObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-rorabina-theme-pref', 'data-rorabina-theme-resolved']
  });

  if (window.rorabinaDarkMode && typeof window.rorabinaDarkMode.onChange === 'function') {
    window.rorabinaDarkMode.onChange(() => {
      clearTimeout(debounceTimer);
      syncFooterAndDisplay7();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncFooterAndDisplay7, { once: true });
  }

  window.addEventListener('load', () => {
    syncFooterAndDisplay7();
    setTimeout(syncFooterAndDisplay7, 250);
  }, { once: true });

  window.addEventListener('resize', scheduleSync);

  if (document.body) {
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList' && m.addedNodes.length > 0) {
          scheduleSync();
          break;
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();