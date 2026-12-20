// Standalone Web Setting: Split Navbar Typography & Font Token Sync
(function applyGlassNavTypographySetting() {
  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const LIGHT_INK = '#232323';
  const DARK_INK = '#edefeb';

  function isDarkThemeActive() {
    const root = document.documentElement;
    const resolved = root?.getAttribute('data-rorabina-theme-resolved');
    if (resolved === 'dark') return true;
    if (resolved === 'light') return false;
    return Boolean(root?.classList.contains('rorabina-dark-active'));
  }

  function getNavInkColor() {
    return isDarkThemeActive() ? DARK_INK : LIGHT_INK;
  }

  function isBlackOrDefaultColor(color) {
    if (!color) return true;
    const n = color.replace(/\s+/g, '').toLowerCase();
    return n === 'rgb(0,0,0)' || n === 'rgba(0,0,0,1)' || n === '#000' || n === '#000000';
  }

  function copyTypography(source, target, fallbackSource, options = {}) {
    if (!target) return;
    const { overrideColor = null, overrideFontSize = null } = options;
    const p = source ? window.getComputedStyle(source) : null;
    const f = fallbackSource ? window.getComputedStyle(fallbackSource) : null;
    const resolvedColor =
      overrideColor || (p && !isBlackOrDefaultColor(p.color) ? p.color : f?.color || p?.color);

    const props = [
      ['fontFamily', p?.fontFamily || f?.fontFamily],
      ['fontSize', overrideFontSize || p?.fontSize || f?.fontSize],
      ['fontWeight', p?.fontWeight || f?.fontWeight],
      ['fontStyle', p?.fontStyle || f?.fontStyle],
      ['letterSpacing', p?.letterSpacing || f?.letterSpacing],
      ['textTransform', p?.textTransform || f?.textTransform],
      ['color', resolvedColor]
    ];
    props.forEach(([prop, val]) => {
      if (val) {
        target.style.setProperty(prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`), val, 'important');
      }
    });
  }

  function applyInkToBar(bar, ink) {
    if (!bar) return;
    bar.style.setProperty('color', ink, 'important');
    bar.querySelectorAll('.split-brand-group, .split-brand-text, .split-nav-item, .split-item-icon, .split-item-text').forEach((el) => {
      el.style.setProperty('color', ink, 'important');
    });
    bar.querySelectorAll('svg, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"]').forEach((icon) => {
      icon.style.setProperty('color', ink, 'important');
      icon.style.setProperty('fill', 'currentColor', 'important');
      icon.style.setProperty('stroke', 'currentColor', 'important');
    });
    bar.querySelectorAll('.split-mobirise-burger span').forEach((span) => {
      span.style.setProperty('background-color', ink, 'important');
    });
  }

  function syncNavFontToken(sampleEl, ink) {
    if (!sampleEl) return;
    try {
      const computed = window.getComputedStyle(sampleEl);
      const bodyComputed = document.body ? window.getComputedStyle(document.body) : null;
      const rootStyle = document.documentElement.style;
      if (computed?.fontFamily) rootStyle.setProperty('--rorabina-nav-font', computed.fontFamily);
      if (computed?.fontSize) rootStyle.setProperty('--rorabina-nav-font-size', computed.fontSize);
      if (computed?.fontWeight) rootStyle.setProperty('--rorabina-nav-font-weight', computed.fontWeight);
      if (computed?.letterSpacing) rootStyle.setProperty('--rorabina-nav-letter-spacing', computed.letterSpacing);
      if (bodyComputed?.fontSize) rootStyle.setProperty('--rorabina-body-font-size', bodyComputed.fontSize);
      rootStyle.setProperty('--rorabina-nav-ink', ink);
    } catch (_) {}
  }

  function getBrandHeadingSize(sampleLink) {
    const basePx = parseFloat(window.getComputedStyle(sampleLink || document.body).fontSize) || 16;
    const scaledPx = Math.round(basePx * 1.45);
    return `${Math.max(20, Math.min(30, scaledPx))}px`;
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
    const ink = getNavInkColor();
    const brandFontSize = getBrandHeadingSize(sampleLink);

    syncNavFontToken(sampleLink, ink);

    if (topBar) {
      const brandGroup = topBar.querySelector('.split-brand-group');
      const brandLabel = topBar.querySelector('.split-brand-text');
      if (brandGroup) copyTypography(sampleLink, brandGroup, brandTextSource, { overrideColor: ink });
      if (brandLabel) {
        copyTypography(sampleLink, brandLabel, brandTextSource, {
          overrideColor: ink,
          overrideFontSize: brandFontSize
        });
      }
      topBar.querySelectorAll('.split-nav-item').forEach((el) => {
        copyTypography(sampleLink, el, brandTextSource, { overrideColor: ink });
      });
      applyInkToBar(topBar, ink);

      const downloadDropdown = topBar.querySelector('#split-download-dropdown');
      if (downloadDropdown) {
        copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink, { overrideColor: ink });
        downloadDropdown.querySelectorAll('p, .split-dl-copy, .split-dl-desc').forEach((el) => {
          el.style.setProperty('font-size', 'var(--rorabina-body-font-size, 1rem)', 'important');
          el.style.setProperty('line-height', '1.45', 'important');
        });
      }
      const darkDropdown = topBar.querySelector('#split-dark-mode-dropdown');
      if (darkDropdown) {
        copyTypography(sampleDropItem || sampleLink, darkDropdown, sampleLink, { overrideColor: ink });
        darkDropdown.querySelectorAll('.rorabina-dm-option').forEach((opt) => {
          copyTypography(sampleDropItem || sampleLink, opt, sampleLink, { overrideColor: ink });
        });
        const dmTitle = darkDropdown.querySelector('.rorabina-dm-title');
        if (dmTitle) {
          copyTypography(sampleLink, dmTitle, sampleDropItem, { overrideColor: ink });
          dmTitle.style.setProperty('font-weight', '700', 'important');
        }
      }
    }

    if (bottomBar) {
      bottomBar.querySelectorAll('.split-nav-item').forEach((el) => {
        copyTypography(sampleLink, el, brandTextSource, { overrideColor: ink });
      });
      bottomBar.querySelectorAll('.split-item-icon').forEach((el) => {
        el.style.setProperty('display', 'inline-flex', 'important');
        el.style.setProperty('align-items', 'center', 'important');
        el.style.setProperty('justify-content', 'center', 'important');
        el.style.setProperty('line-height', '1', 'important');
        el.style.setProperty('vertical-align', 'middle', 'important');
      });
      applyInkToBar(bottomBar, ink);
      window.rorabinaGlassNav?.enforceShortBottomBar?.(bottomBar);
      bottomBar.querySelectorAll('.split-more-dropdown a, .split-item-popover a').forEach((el) => {
        copyTypography(sampleDropItem, el, sampleLink, { overrideColor: ink });
      });
    }
  }

  const api = {
    copyTypography,
    syncAllNavTypography,
    getNavInkColor
  };

  window.rorabinaGlassNavTypography = api;
  window.rorabinaGlassNav = Object.assign(window.rorabinaGlassNav || {}, api);

  if (typeof window.rorabinaDarkMode?.onChange === 'function') {
    window.rorabinaDarkMode.onChange(syncAllNavTypography);
  }

  if (!document.documentElement.dataset.rorabinaNavInkObserved) {
    document.documentElement.dataset.rorabinaNavInkObserved = 'true';
    new MutationObserver(syncAllNavTypography).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-rorabina-theme-pref', 'data-rorabina-theme-resolved']
    });
  }
})();