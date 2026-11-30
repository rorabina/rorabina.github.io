// Standalone Web Setting: Adaptive Footer & section.display-7 Background Color Sync
(function applyAdaptiveFooterSetting() {
  if (window.location.pathname.startsWith('/app/')) return;

  const STYLE_ID = 'adaptive-footer-setting-styles';

  const isTransparent = (bg) => {
    if (!bg || bg === 'transparent' || bg === 'initial' || bg === 'inherit') return true;
    const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*([\d.]+)\s*)?\)/i);
    return Boolean(m && m[1] !== undefined && parseFloat(m[1]) === 0);
  };

  function resolveElementBackground(el) {
    if (!el) return '';
    // Check element and its descendants (from deepest/last to top) for an opaque background-color
    const nodes = [el, ...Array.from(el.querySelectorAll('*')).reverse()];
    for (const node of nodes) {
      if (node.id === 'rorabina-bottom-glass-bar' || node.closest('#rorabina-bottom-glass-bar')) continue;
      const bg = window.getComputedStyle(node).backgroundColor;
      if (!isTransparent(bg)) return bg;
    }

    // Fallback: check inline or computed background shorthand if it contains an rgb/rgba/hex color
    const bgShorthand = window.getComputedStyle(el).background || '';
    const rgbMatch = bgShorthand.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)/i);
    if (rgbMatch && !isTransparent(rgbMatch[0])) return rgbMatch[0];

    const hexMatch = bgShorthand.match(/#[0-9a-f]{3,8}\b/i);
    if (hexMatch) return hexMatch[0];

    return '';
  }

  function findTargetBackgroundColor(display7, footerEl) {
    // 1. Check visible non-menu, non-attribution sections from bottom to top
    const contentSections = Array.from(document.querySelectorAll('section, footer, main > div')).filter((el) => {
      if (el === display7) return false;
      if (el.closest('section[class*="menu"]')) return false;
      if (el.id === 'rorabina-top-glass-bar' || el.id === 'rorabina-bottom-glass-bar') return false;
      if (el.id === 'scrollToTop' || el.classList.contains('scrollToTop')) return false;
      if (el.querySelector && el.querySelector('a[href*="mobirise.com"]')) return false;
      const rect = el.getBoundingClientRect();
      return rect.height > 16;
    });

    for (let i = contentSections.length - 1; i >= 0; i--) {
      const resolved = resolveElementBackground(contentSections[i]);
      if (resolved) return resolved;
    }

    // 2. Walk previousElementSibling from footerEl or display7 as a secondary check
    let prev = footerEl ? footerEl.previousElementSibling : display7?.previousElementSibling;
    while (prev) {
      const tag = prev.tagName ? prev.tagName.toLowerCase() : '';
      const skip =
        tag === 'script' ||
        tag === 'style' ||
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

    // 3. Fallback to body background or #000
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    return !isTransparent(bodyBg) ? bodyBg : '#000';
  }

  function syncFooterAndDisplay7() {
    const display7 = document.querySelector('section.display-7');
    const footerEl =
      document.querySelector('section#footer, footer, .footer, section[class*="footer"]') ||
      (display7 ? display7.previousElementSibling : null);

    const targetBg = findTargetBackgroundColor(display7, footerEl);
    const probe = footerEl?.querySelector('p, span, a, li, div') || footerEl;
    const fs = probe ? window.getComputedStyle(probe).fontSize : '';

    let tag = document.getElementById(STYLE_ID);
    if (!tag) {
      tag = document.createElement('style');
      tag.id = STYLE_ID;
      document.head.appendChild(tag);
    }

    tag.textContent = `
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
      section.display-7 .row,
      section.display-7 [class*="mbr-"] {
        background: ${targetBg} !important;
        background-color: ${targetBg} !important;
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
        opacity: 1 !important;
        visibility: visible !important;
        display: inline-block !important;
      }
    `;
  }

  let debounceTimer = null;
  function scheduleSync() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(syncFooterAndDisplay7, 60);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncFooterAndDisplay7);
  } else {
    syncFooterAndDisplay7();
  }

  window.addEventListener('load', () => {
    syncFooterAndDisplay7();
    setTimeout(syncFooterAndDisplay7, 250);
  });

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
