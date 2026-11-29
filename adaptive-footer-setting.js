// Standalone Web Setting: Adaptive Footer & section.display-7 Background Color Sync
(function applyAdaptiveFooterSetting() {
  const isTransparent = (bg) => {
    if (!bg || bg === 'transparent') return true;
    const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*, \s*\d+\s*(?:,\s*([\d.]+)\s*)?\)/i);
    return m && m[1] !== undefined && parseFloat(m[1]) === 0;
  };

  function syncFooterAndDisplay7() {
    const display7 = document.querySelector('section.display-7');
    const footerEl = document.querySelector('section#footer, footer, .footer, section[class*="footer"]') ||
      (display7 ? display7.previousElementSibling : null);

    // Walk upwards from the footer to detect the background color of the preceding visible block
    let prev = footerEl ? footerEl.previousElementSibling : display7?.previousElementSibling;
    let targetBg = '';

    while (prev) {
      const tag = prev.tagName.toLowerCase();
      const skip = tag === 'script' || tag === 'style' ||
        prev.id === 'scrollToTop' || prev.classList.contains('scrollToTop') ||
        prev.classList.contains('display-7');

      if (!skip && prev.offsetHeight > 0) {
        const bg = window.getComputedStyle(prev).backgroundColor;
        if (!isTransparent(bg)) {
          targetBg = bg;
          break;
        }
      }
      prev = prev.previousElementSibling;
    }

    if (!targetBg) {
      const bodyBg = window.getComputedStyle(document.body).backgroundColor;
      targetBg = !isTransparent(bodyBg) ? bodyBg : '#000';
    }

    const probe = footerEl?.querySelector('p, span, a, li, div') || footerEl;
    const fs = probe ? window.getComputedStyle(probe).fontSize : '';

    let tag = document.getElementById('adaptive-footer-setting-styles');
    if (!tag) {
      tag = document.createElement('style');
      tag.id = 'adaptive-footer-setting-styles';
      document.head.appendChild(tag);
    }

    tag.textContent = `
      section#footer, footer, .footer, section[class*="footer"],
      section#footer > div, footer > div, .footer > div, section[class*="footer"] > div,
      section.display-7, section.display-7 > div, section.display-7 .container, section.display-7 .row {
        background: ${targetBg} !important;
        background-color: ${targetBg} !important;
      }
      section.display-7, section.display-7 * {
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
      }
      section.display-7 a, section.display-7 a * {
        ${fs ? `font-size: ${fs} !important;` : ''}
        opacity: 1 !important;
        visibility: visible !important;
        display: inline-block !important;
      }
    `;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncFooterAndDisplay7);
  } else {
    syncFooterAndDisplay7();
  }
  window.addEventListener('load', syncFooterAndDisplay7);
})();
