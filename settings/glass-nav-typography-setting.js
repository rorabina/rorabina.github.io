// Standalone Web Setting: Split Navbar Typography & Font Token Sync
(function applyGlassNavTypographySetting() {
  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';

  function isBlackOrDefaultColor(color) {
    if (!color) return true;
    const n = color.replace(/\s+/g, '').toLowerCase();
    return n === 'rgb(0,0,0)' || n === 'rgba(0,0,0,1)' || n === '#000' || n === '#000000';
  }

  function copyTypography(source, target, fallbackSource) {
    if (!target) return;
    const p = source ? window.getComputedStyle(source) : null;
    const f = fallbackSource ? window.getComputedStyle(fallbackSource) : null;
    const isBrandText = Boolean(target.classList?.contains('split-brand-text'));
    const props = [
      ['fontFamily', p?.fontFamily || f?.fontFamily],
      ['fontSize', p?.fontSize || f?.fontSize],
      ['fontWeight', isBrandText ? '700' : p?.fontWeight || f?.fontWeight],
      ['fontStyle', p?.fontStyle || f?.fontStyle],
      ['letterSpacing', p?.letterSpacing || f?.letterSpacing],
      ['textTransform', p?.textTransform || f?.textTransform],
      ['color', p && !isBlackOrDefaultColor(p.color) ? p.color : f?.color || p?.color]
    ];
    props.forEach(([prop, val]) => {
      if (val) {
        target.style.setProperty(prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`), val, 'important');
      }
    });
  }

  function syncNavFontToken(sampleEl) {
    if (!sampleEl) return;
    try {
      const computed = window.getComputedStyle(sampleEl);
      const rootStyle = document.documentElement.style;
      if (computed?.fontFamily) rootStyle.setProperty('--rorabina-nav-font', computed.fontFamily);
      if (computed?.fontSize) rootStyle.setProperty('--rorabina-nav-font-size', computed.fontSize);
      if (computed?.fontWeight) rootStyle.setProperty('--rorabina-nav-font-weight', computed.fontWeight);
      if (computed?.letterSpacing) rootStyle.setProperty('--rorabina-nav-letter-spacing', computed.letterSpacing);
      if (computed?.color && !isBlackOrDefaultColor(computed.color)) {
        rootStyle.setProperty('--rorabina-nav-ink', computed.color);
      }
    } catch (_) {}
  }

  function syncBrandMarkTypography(brandLabel) {
    if (!brandLabel) return;
    brandLabel.style.setProperty('font-weight', '700', 'important');
    brandLabel.style.setProperty('line-height', '1', 'important');
    brandLabel.querySelectorAll('.split-brand-strong, strong').forEach((el) => {
      el.style.setProperty('font-weight', '700', 'important');
      el.style.setProperty('line-height', '1', 'important');
      el.style.setProperty('font-synthesis-weight', 'none');
    });
    brandLabel.querySelectorAll('sup, .split-brand-sup').forEach((sup) => {
      sup.style.setProperty('position', 'relative', 'important');
      sup.style.setProperty('display', 'inline-block', 'important');
      sup.style.setProperty('vertical-align', 'baseline', 'important');
      sup.style.setProperty('top', '-0.42em', 'important');
      sup.style.setProperty('font-size', '0.62em', 'important');
      sup.style.setProperty('line-height', '0', 'important');
      sup.style.setProperty('letter-spacing', '0', 'important');
      sup.style.setProperty('margin-right', '0.04em', 'important');
      sup.style.setProperty('font-weight', '700', 'important');
      sup.style.setProperty('font-synthesis-weight', 'none');
    });
  }

  function syncAllNavTypography() {
    const nav = document.querySelector('nav.navbar');
    if (!nav) return;
    const brandEl = nav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;
    const topBar = document.getElementById(TOP_BAR_ID);
    const bottomBar = document.getElementById(BOTTOM_BAR_ID);

    syncNavFontToken(sampleLink);

    if (topBar) {
      const brandGroup = topBar.querySelector('.split-brand-group');
      const brandLabel = topBar.querySelector('.split-brand-text');
      if (brandGroup) copyTypography(brandTextSource, brandGroup, sampleLink);
      if (brandLabel) {
        copyTypography(sampleLink, brandLabel, brandTextSource);
        syncBrandMarkTypography(brandLabel);
      }
      topBar.querySelectorAll('.split-nav-item').forEach((el) => copyTypography(sampleLink, el, brandTextSource));
      const downloadDropdown = topBar.querySelector('#split-download-dropdown');
      if (downloadDropdown) copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
      const darkDropdown = topBar.querySelector('#split-dark-mode-dropdown');
      if (darkDropdown) {
        copyTypography(sampleDropItem || sampleLink, darkDropdown, sampleLink);
        darkDropdown.querySelectorAll('.rorabina-dm-option').forEach((opt) => {
          copyTypography(sampleDropItem || sampleLink, opt, sampleLink);
        });
        const dmTitle = darkDropdown.querySelector('.rorabina-dm-title');
        if (dmTitle) {
          copyTypography(sampleLink, dmTitle, sampleDropItem);
          dmTitle.style.setProperty('font-weight', '700', 'important');
        }
      }
    }

    if (bottomBar) {
      bottomBar.querySelectorAll('.split-nav-item').forEach((el) => copyTypography(sampleLink, el, brandTextSource));
      bottomBar.querySelectorAll('.split-item-icon').forEach((el) => {
        el.style.setProperty('display', 'inline-flex', 'important');
        el.style.setProperty('align-items', 'center', 'important');
        el.style.setProperty('justify-content', 'center', 'important');
        el.style.setProperty('line-height', '1', 'important');
        el.style.setProperty('vertical-align', 'middle', 'important');
      });
      window.rorabinaGlassNav?.enforceShortBottomBar?.(bottomBar);
      bottomBar.querySelectorAll('.split-more-dropdown a, .split-item-popover a').forEach((el) => {
        copyTypography(sampleDropItem, el, sampleLink);
      });
    }
  }

  const api = {
    copyTypography,
    syncAllNavTypography
  };

  window.rorabinaGlassNavTypography = api;
  window.rorabinaGlassNav = Object.assign(window.rorabinaGlassNav || {}, api);
})();