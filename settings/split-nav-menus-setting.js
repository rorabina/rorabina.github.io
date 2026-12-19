// Standalone Web Setting: Split Navbar Menu Data, Label Normalization & Popover Builders
(function applySplitNavMenusSetting() {
  const DEFAULT_SUBLINKS = {
    insights: [
      { text: 'All Insights', href: 'insights.html', sourceEl: null },
      { text: 'Conscious Dining', href: 'conscious-dining.html', sourceEl: null },
      { text: 'Data Annotation', href: 'data-annotation.html', sourceEl: null }
    ],
    portfolio: [
      { text: 'All Portfolio', href: 'portfolio.html', sourceEl: null },
      { text: 'Web Utilities', href: 'web-utilities.html', sourceEl: null }
    ]
  };

  const DEFAULT_MORE_ITEMS = [
    { text: 'About', href: 'about.html', sourceEl: null },
    { text: 'Animal Welfare', href: 'animal-welfare.html', sourceEl: null },
    { text: 'Environmental Welfare', href: 'environmental-welfare.html', sourceEl: null },
    { text: 'Social Welfare', href: 'social-welfare.html', sourceEl: null },
    { text: 'Photography', href: 'photography.html', sourceEl: null },
    { text: 'Visual Artworks', href: 'visual-artworks.html', sourceEl: null },
    { text: 'Design Concepts', href: 'design-concepts.html', sourceEl: null },
    { text: 'Web Dev', href: 'web-dev.html', sourceEl: null },
    { text: 'Defense Tech', href: 'defense-tech.html', sourceEl: null },
    { text: 'Space Tech', href: 'space-tech.html', sourceEl: null },
    { text: 'Local Travels', href: 'local-travels.html', sourceEl: null },
    { text: 'Events', href: 'events.html', sourceEl: null },
    { text: 'Timeline', href: 'timeline.html', sourceEl: null },
    { text: 'RL 2028', href: 'rl2028.html', sourceEl: null },
    { text: 'Merch', href: 'merch.html', sourceEl: null },
    { text: 'Privacy', href: 'privacy.html', sourceEl: null },
    { text: 'Terms', href: 'terms.html', sourceEl: null }
  ];

  function getHelpers() {
    return (
      window.rorabinaGlassNav || {
        copyTypography: () => {}
      }
    );
  }

  function extractIcon(el) {
    if (!el) return '<span class="split-item-icon">•</span>';
    const icon = el.querySelector('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i');
    if (icon) {
      const clone = icon.cloneNode(true);
      clone.classList.add('split-item-icon');
      return clone.outerHTML;
    }
    const text = (el.textContent || '').trim();
    const firstCode = text.codePointAt(0);
    if (firstCode && firstCode > 0x2500) {
      return `<span class="split-item-icon">${String.fromCodePoint(firstCode)}</span>`;
    }
    return '<span class="split-item-icon">•</span>';
  }

  function normalizeLabelText(rawText, href) {
    const cleaned = (rawText || '').replace(/\s+/g, ' ').trim();
    if (/^web\s+utilities$/i.test(cleaned) || (href && /web-utilities\.html/i.test(href) && !cleaned)) {
      return 'Utilities';
    }
    if (/^save\s+offline$/i.test(cleaned)) {
      return 'Save';
    }
    if (/^insights$/i.test(cleaned) || (href && /insights\.html/i.test(href) && !cleaned)) {
      return 'Insights';
    }
    if (/^portfolio$/i.test(cleaned) || (href && /portfolio\.html/i.test(href) && !cleaned)) {
      return 'Portfolio';
    }
    return cleaned;
  }

  function cleanText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i').forEach((n) => n.remove());
    return normalizeLabelText(clone.textContent || '', el.getAttribute('href') || '');
  }

  function isDedicatedBottomDropdown(labelLower, href) {
    return (
      labelLower === 'insights' ||
      labelLower.startsWith('insights ') ||
      Boolean(href && /insights\.html/i.test(href)) ||
      labelLower === 'portfolio' ||
      labelLower.startsWith('portfolio ') ||
      Boolean(href && /portfolio\.html/i.test(href))
    );
  }

  function getFallbackSubLinks(labelLower, href, sourceEl) {
    if (labelLower.startsWith('insight') || (href && /insights\.html/i.test(href))) {
      return DEFAULT_SUBLINKS.insights.map((entry) => ({ ...entry, sourceEl }));
    }
    if (labelLower.startsWith('portfolio') || (href && /portfolio\.html/i.test(href))) {
      return DEFAULT_SUBLINKS.portfolio.map((entry) => ({ ...entry, sourceEl }));
    }
    return [];
  }

  function renderFallbackChoice(dropdownEl) {
    if (!dropdownEl) return;
    if (localStorage.getItem('pwa_fully_cached') === 'true') {
      dropdownEl.classList.add('is-ready-compact');
      dropdownEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:6px;font:inherit;color:inherit">` +
        `<div style="font-weight:400 !important" class="pwa-ready-text">Ready for offline use!</div>` +
        `</div>`;
      return;
    }
    dropdownEl.classList.remove('is-ready-compact');
    dropdownEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:8px;font:inherit;color:inherit">` +
      `<div style="font-weight:700">Download for Offline Use?</div>` +
      `<div style="font-size:.88em;line-height:1.35;opacity:.95">Offline bundle size.</div>` +
      `<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">` +
      `<button type="button" class="split-dl-no" style="border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.12);color:inherit;border-radius:8px !important;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">No</button>` +
      `<button type="button" class="split-dl-yes" style="border:none;background:#3b82f6;color:#fff;border-radius:8px !important;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">Yes</button>` +
      `</div>` +
      `</div>`;

    dropdownEl.querySelector('.split-dl-no')?.addEventListener('click', () => {
      document.getElementById('split-download-wrapper')?.classList.remove('is-open');
      document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
    });
    dropdownEl.querySelector('.split-dl-yes')?.addEventListener('click', () => {
      localStorage.setItem('pwa_offline_opt_in', 'yes');
      window.rorabinaOfflineDialog?.onOpen?.();
      window.positionSplitDownloadDropdown?.();
    });
  }

  function populateItemPopover(popoverEl, wrapperEl, triggerBtn, item, sampleLink, sampleDropItem) {
    if (!popoverEl) return;
    const { copyTypography } = getHelpers();
    popoverEl.innerHTML = '';
    const subLinks = Array.isArray(item.subLinks) && item.subLinks.length > 0
      ? item.subLinks
      : getFallbackSubLinks((item.text || '').toLowerCase(), item.href || '', item.sourceEl);
    const entries = subLinks.length > 0
      ? subLinks
      : [{ text: item.text || 'Open', href: item.href || '#', sourceEl: item.sourceEl }];

    entries.forEach((entry) => {
      const link = document.createElement('a');
      link.href = entry.href || item.href || '#';
      link.textContent = entry.text || item.text || 'Open';
      copyTypography(entry.sourceEl, link, sampleDropItem || sampleLink);
      link.addEventListener('click', () => {
        wrapperEl.classList.remove('is-open');
        triggerBtn.setAttribute('aria-expanded', 'false');
      });
      popoverEl.appendChild(link);
    });
  }

  function populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, _bottomItems, moreItems, sampleLink, sampleDropItem) {
    if (!moreDropdown) return;
    const { copyTypography } = getHelpers();
    moreDropdown.innerHTML = '';

    const resolvedMore = Array.isArray(moreItems) && moreItems.length > 0 ? moreItems : DEFAULT_MORE_ITEMS;
    resolvedMore.forEach((m) => {
      const link = document.createElement('a');
      link.href = m.href;
      link.textContent = m.text;
      copyTypography(m.sourceEl, link, sampleDropItem || sampleLink);
      link.addEventListener('click', () => {
        moreWrapper.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      });
      moreDropdown.appendChild(link);
    });
  }

  window.rorabinaSplitNavMenus = {
    DEFAULT_SUBLINKS,
    DEFAULT_MORE_ITEMS,
    extractIcon,
    normalizeLabelText,
    cleanText,
    isDedicatedBottomDropdown,
    getFallbackSubLinks,
    renderFallbackChoice,
    populateItemPopover,
    populateMoreDropdown
  };
})();