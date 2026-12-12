// Standalone Web Setting: Split Navbar DOM Construction, Controls & Viewport Sync
(function applySplitNavBuilderSetting() {
  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';
  const TIGHT_WIDTH_MAX = 340;

  function getHelpers() {
    return (
      window.rorabinaGlassNav || {
        isTightViewport: () => (document.documentElement.clientWidth || window.innerWidth) <= TIGHT_WIDTH_MAX,
        syncTightLayout: () => false,
        closeAppearancePopovers: () => {},
        isAppearancePopoverVisible: () => false,
        copyTypography: () => {},
        syncAllNavTypography: () => {},
        positionDropdownBelowTopBar: () => {},
        positionDropdownAboveBottomBar: () => {}
      }
    );
  }

  function extractIcon(el) {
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
    return cleaned;
  }

  function cleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg, i').forEach((n) => n.remove());
    return normalizeLabelText(clone.textContent || '', el.getAttribute('href') || '');
  }

  function renderFallbackChoice(dropdownEl) {
    if (!dropdownEl) return;
    if (localStorage.getItem('pwa_fully_cached') === 'true') {
      if (window.rorabinaOfflineUi?.renderReady) {
        window.rorabinaOfflineUi.renderReady(false, false, async () => {
          await window.rorabinaCacheManager?.deleteOfflineFiles?.();
          renderFallbackChoice(dropdownEl);
          document.getElementById('split-download-toggle-btn')?.classList.add('has-update');
        });
        return;
      }
      dropdownEl.classList.add('is-ready-compact');
      dropdownEl.innerHTML =
        `<div class="pwa-popover-box is-ready-box" style="display:flex;flex-direction:column;gap:8px;font:inherit;color:inherit">` +
          `<div class="pwa-ready-text" style="font-weight:400 !important">Ready for offline use!</div>` +
          `<div class="pwa-btns" style="display:flex;justify-content:flex-end;gap:8px">` +
            `<button type="button" class="pwa-btn pwa-delete" style="border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.12);color:inherit;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">Delete</button>` +
          `</div>` +
        `</div>`;
      dropdownEl.querySelector('.pwa-delete')?.addEventListener('click', async (e) => {
        e.stopPropagation();
        document.getElementById('split-download-wrapper')?.classList.remove('is-open');
        document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
        await window.rorabinaCacheManager?.deleteOfflineFiles?.();
        document.getElementById('split-download-toggle-btn')?.classList.add('has-update');
        renderFallbackChoice(dropdownEl);
      });
      return;
    }

    dropdownEl.classList.remove('is-ready-compact');
    dropdownEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:8px;font:inherit;color:inherit">` +
        `<div style="font-weight:700">Download for Offline Use?</div>` +
        `<div style="font-size:.88em;line-height:1.35;opacity:.95">Save pages and tools for offline access.</div>` +
        `<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">` +
          `<button type="button" class="split-dl-no" style="border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.12);color:inherit;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">No</button>` +
          `<button type="button" class="split-dl-yes" style="border:none;background:#3b82f6;color:#fff;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit">Yes</button>` +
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

  function populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem) {
    if (!moreDropdown) return;
    const helpers = getHelpers();
    const isTight = helpers.isTightViewport ? helpers.isTightViewport() : (document.documentElement.clientWidth || window.innerWidth) <= TIGHT_WIDTH_MAX;

    moreDropdown.innerHTML = '';

    if (isTight && bottomItems.length > 0) {
      const iconsTitle = document.createElement('div');
      iconsTitle.className = 'split-tight-more-section-title';
      iconsTitle.textContent = 'Navigation';
      helpers.copyTypography(sampleDropItem || sampleLink, iconsTitle, sampleLink);
      moreDropdown.appendChild(iconsTitle);

      bottomItems.forEach((item) => {
        const link = document.createElement('a');
        link.href = item.href;
        link.className = 'split-tight-more-item';
        link.innerHTML = `${item.iconHtml || ''}<span class="split-tight-item-label">${item.text}</span>`;
        helpers.copyTypography(item.sourceEl, link, sampleDropItem || sampleLink);
        link.style.setProperty('display', 'flex', 'important');
        link.style.setProperty('align-items', 'center', 'important');
        link.style.setProperty('gap', '10px', 'important');
        link.querySelectorAll('.split-item-icon, .split-item-icon *').forEach((iconNode) => {
          iconNode.style.setProperty('position', 'static', 'important');
          iconNode.style.setProperty('top', 'auto', 'important');
          iconNode.style.setProperty('bottom', 'auto', 'important');
          iconNode.style.setProperty('margin', '0', 'important');
          iconNode.style.setProperty('line-height', '1', 'important');
        });
        link.addEventListener('click', () => {
          moreWrapper.classList.remove('is-open');
          moreBtn.setAttribute('aria-expanded', 'false');
        });
        moreDropdown.appendChild(link);
      });

      if (moreItems.length > 0) {
        const divider = document.createElement('div');
        divider.className = 'split-tight-more-divider';
        moreDropdown.appendChild(divider);

        const moreTitle = document.createElement('div');
        moreTitle.className = 'split-tight-more-section-title';
        moreTitle.textContent = 'More';
        helpers.copyTypography(sampleDropItem || sampleLink, moreTitle, sampleLink);
        moreDropdown.appendChild(moreTitle);
      }
    }

    moreItems.forEach((m) => {
      const link = document.createElement('a');
      link.href = m.href;
      link.textContent = m.text;
      helpers.copyTypography(m.sourceEl, link, sampleDropItem);
      link.addEventListener('click', () => {
        moreWrapper.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      });
      moreDropdown.appendChild(link);
    });
  }

  function styleNavbarPill() {
    const helpers = getHelpers();
    const {
      syncTightLayout,
      closeAppearancePopovers,
      isAppearancePopoverVisible,
      copyTypography,
      syncAllNavTypography,
      positionDropdownBelowTopBar,
      positionDropdownAboveBottomBar
    } = helpers;

    if (document.getElementById(TOP_BAR_ID) && document.getElementById(BOTTOM_BAR_ID)) {
      document.documentElement.classList.add('split-nav-ready');
      syncTightLayout(document.getElementById(TOP_BAR_ID), document.getElementById(BOTTOM_BAR_ID));
      syncAllNavTypography();
      window.splitNavSizeSync?.();
      window.rorabinaOfflineDialog?.bindHost?.();
      window.positionSplitDownloadDropdown?.();
      return true;
    }

    const nav = document.querySelector('nav.navbar');
    if (!nav) return false;

    const brandEl = nav.querySelector('.navbar-brand, a[href*="index.html"], a[href="/"]');
    const brandImg = brandEl ? brandEl.querySelector('img') : null;
    const brandHref = (brandEl && brandEl.getAttribute('href')) || 'index.html';
    const brandName = 'Rorabina';
    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;

    let mobileApp = null;
    let offlineTrigger = null;
    let darkModeItem = null;
    const bottomItems = [];
    const moreItems = [];

    nav.querySelectorAll('.navbar-nav > .nav-item, .navbar-nav > li').forEach((li) => {
      const dropLinks = Array.from(li.querySelectorAll('.dropdown-menu a, .dropdown-item'));
      const mainLink = li.querySelector(':scope > a.nav-link, :scope > a, :scope > button');
      const label = cleanText(mainLink || li).toLowerCase();

      if (dropLinks.length > 0 || label.includes('more')) {
        dropLinks.forEach((a) => {
          const href = a.getAttribute('href');
          const text = normalizeLabelText(cleanText(a), href);
          if (text && href) moreItems.push({ text, href, sourceEl: a });
        });
        return;
      }

      if (!mainLink) return;
      const href = mainLink.getAttribute('href') || '#';
      const item = {
        text: normalizeLabelText(cleanText(mainLink), href),
        href,
        iconHtml: extractIcon(mainLink),
        sourceEl: mainLink
      };

      if (label.includes('mobile app')) {
        mobileApp = item;
      } else if (label === 'save' || label.includes('save offline') || label.includes('offline')) {
        offlineTrigger = { ...item, text: item.text || 'Save' };
      } else if (label.includes('dark mode') || label.includes('appearance')) {
        darkModeItem = item;
      } else {
        bottomItems.push(item);
      }
    });

    const topBar = document.createElement('nav');
    topBar.id = TOP_BAR_ID;
    topBar.className = 'glass-nav-pill split-nav-pill';

    const brandGroup = document.createElement('a');
    brandGroup.className = 'split-brand-group';
    brandGroup.href = brandHref;
    copyTypography(brandTextSource, brandGroup, sampleLink);

    if (brandImg && brandImg.getAttribute('src')) {
      const imgClone = document.createElement('img');
      imgClone.src = brandImg.getAttribute('src');
      imgClone.alt = brandName;
      brandGroup.appendChild(imgClone);
    }

    const brandLabel = document.createElement('span');
    brandLabel.className = 'split-brand-text';
    brandLabel.textContent = brandName;
    copyTypography(sampleLink, brandLabel, brandTextSource);
    brandLabel.style.setProperty('font-weight', '700', 'important');
    brandGroup.appendChild(brandLabel);
    topBar.appendChild(brandGroup);

    const topRight = document.createElement('div');
    topRight.className = 'split-top-right';

    if (mobileApp) {
      const appBtn = document.createElement('a');
      appBtn.className = 'split-nav-item';
      appBtn.href = mobileApp.href;
      copyTypography(mobileApp.sourceEl, appBtn, sampleLink);
      appBtn.innerHTML = `<span class="split-item-text">${mobileApp.text}</span>`;
      topRight.appendChild(appBtn);
    }

    const downloadWrapper = document.createElement('div');
    downloadWrapper.className = 'split-download-wrapper';
    downloadWrapper.id = 'split-download-wrapper';

    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.id = 'split-download-toggle-btn';
    downloadBtn.className = 'split-nav-item';
    const saveLabel = offlineTrigger?.text || 'Save';
    downloadBtn.setAttribute('aria-label', saveLabel);
    downloadBtn.setAttribute('title', saveLabel);
    downloadBtn.setAttribute('aria-expanded', 'false');
    copyTypography(offlineTrigger?.sourceEl || sampleLink, downloadBtn, sampleLink);
    downloadBtn.innerHTML =
      `${offlineTrigger?.iconHtml || '<span class="split-item-icon">⬇</span>'}` +
      `<span class="split-update-badge" aria-hidden="true">1</span>`;

    const downloadDropdown = document.createElement('div');
    downloadDropdown.id = 'split-download-dropdown';
    downloadDropdown.className = 'split-download-dropdown';
    copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
    renderFallbackChoice(downloadDropdown);

    let moreWrapperRef = null;
    let moreBtnRef = null;

    downloadBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !downloadWrapper.classList.contains('is-open');
      closeAppearancePopovers();
      if (moreWrapperRef) {
        moreWrapperRef.classList.remove('is-open');
        moreBtnRef?.setAttribute('aria-expanded', 'false');
      }
      downloadWrapper.classList.toggle('is-open', willOpen);
      downloadBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        if (!downloadDropdown.innerHTML.trim()) renderFallbackChoice(downloadDropdown);
        window.rorabinaOfflineDialog?.onOpen?.();
        positionDropdownBelowTopBar(downloadWrapper, downloadDropdown);
      }
    });

    downloadWrapper.appendChild(downloadBtn);
    downloadWrapper.appendChild(downloadDropdown);
    topRight.appendChild(downloadWrapper);

    if (darkModeItem) {
      const darkBtn = document.createElement(darkModeItem.sourceEl?.tagName === 'BUTTON' ? 'button' : 'a');
      darkBtn.id = 'split-dark-mode-btn';
      darkBtn.className = 'split-nav-item';
      if (darkBtn.tagName === 'BUTTON') {
        darkBtn.type = 'button';
      } else {
        darkBtn.href = darkModeItem.href;
      }
      const darkLabel = darkModeItem.text || 'Appearance';
      darkBtn.setAttribute('aria-label', darkLabel);
      darkBtn.setAttribute('title', darkLabel);
      darkBtn.setAttribute('aria-expanded', 'false');
      copyTypography(darkModeItem.sourceEl, darkBtn, sampleLink);
      darkBtn.innerHTML = darkModeItem.iconHtml || '<span class="split-item-icon">◐</span>';
      darkBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        downloadWrapper.classList.remove('is-open');
        downloadBtn.setAttribute('aria-expanded', 'false');
        if (moreWrapperRef) {
          moreWrapperRef.classList.remove('is-open');
          moreBtnRef?.setAttribute('aria-expanded', 'false');
        }

        if (typeof window.rorabinaAppearancePopover?.toggle === 'function') {
          window.rorabinaAppearancePopover.toggle();
          return;
        }

        if (isAppearancePopoverVisible()) {
          closeAppearancePopovers();
          darkBtn.setAttribute('aria-expanded', 'false');
          return;
        }

        if (darkModeItem.sourceEl && darkModeItem.sourceEl !== darkBtn) {
          darkModeItem.sourceEl.click();
          darkBtn.setAttribute('aria-expanded', 'true');
        }
      });
      downloadWrapper.insertAdjacentElement('afterend', darkBtn);
    }

    topBar.appendChild(topRight);

    const bottomBar = document.createElement('nav');
    bottomBar.id = BOTTOM_BAR_ID;
    bottomBar.className = 'glass-nav-pill split-nav-pill';

    const bottomRow = document.createElement('div');
    bottomRow.className = 'split-bottom-nav';

    bottomItems.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'split-nav-item';
      link.href = item.href;
      link.setAttribute('aria-label', item.text);
      link.setAttribute('title', item.text);
      copyTypography(item.sourceEl, link, sampleLink);
      link.innerHTML = `${item.iconHtml}<span class="split-item-text">${item.text}</span>`;
      bottomRow.appendChild(link);
    });

    const moreWrapper = document.createElement('div');
    moreWrapper.className = 'split-more-wrapper';
    moreWrapperRef = moreWrapper;

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'split-nav-item';
    moreBtn.setAttribute('aria-label', 'More menu');
    moreBtn.setAttribute('title', 'More');
    moreBtn.setAttribute('aria-expanded', 'false');
    moreBtnRef = moreBtn;
    copyTypography(sampleLink, moreBtn, brandTextSource);
    moreBtn.innerHTML =
      `<span class="split-mobirise-burger" aria-hidden="true"><span></span><span></span><span></span></span>` +
      `<span class="split-item-text">More</span>`;

    const moreDropdown = document.createElement('div');
    moreDropdown.className = 'split-more-dropdown';
    populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem);

    const toggleMore = (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadWrapper.classList.remove('is-open');
      downloadBtn.setAttribute('aria-expanded', 'false');
      closeAppearancePopovers();
      const isOpen = moreWrapper.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem);
        positionDropdownAboveBottomBar(moreWrapper, moreDropdown);
      }
    };

    moreBtn.addEventListener('click', toggleMore);

    if (!document.documentElement.dataset.splitNavDocBound) {
      document.documentElement.dataset.splitNavDocBound = 'true';
      document.addEventListener('click', (e) => {
        const mw = document.querySelector('.split-more-wrapper');
        const mb = mw ? mw.querySelector('.split-more-wrapper > button.split-nav-item') : null;
        if (mw && !mw.contains(e.target)) {
          mw.classList.remove('is-open');
          mb?.setAttribute('aria-expanded', 'false');
        }
        const dw = document.getElementById('split-download-wrapper');
        const db = document.getElementById('split-download-toggle-btn');
        if (dw && !dw.contains(e.target)) {
          dw.classList.remove('is-open');
          db?.setAttribute('aria-expanded', 'false');
        }
        const darkBtnEl = document.getElementById('split-dark-mode-btn');
        const clickedAppearancePop = Array.from(
          document.querySelectorAll('#split-dark-mode-dropdown, .rorabina-glass-popover')
        ).some((pop) => pop.contains(e.target));
        if (darkBtnEl && !darkBtnEl.contains(e.target) && !clickedAppearancePop) {
          closeAppearancePopovers();
          darkBtnEl.setAttribute('aria-expanded', 'false');
        }
      });
    }

    moreWrapper.appendChild(moreBtn);
    moreWrapper.appendChild(moreDropdown);
    bottomRow.appendChild(moreWrapper);
    bottomBar.appendChild(bottomRow);

    if (document.body) {
      document.body.appendChild(topBar);
      document.body.appendChild(bottomBar);
      document.documentElement.classList.add('split-nav-ready');
    }

    syncTightLayout(topBar, bottomBar);
    syncAllNavTypography();
    window.splitNavSizeSync?.();
    window.rorabinaOfflineDialog?.bindHost?.();
    window.positionSplitDownloadDropdown?.();
    return true;
  }

  function tryBuildSplitNav(retries = 25) {
    const built = styleNavbarPill();
    if (!built && retries > 0) {
      setTimeout(() => tryBuildSplitNav(retries - 1), 100);
    }
  }

  function resyncNavOnViewportChange() {
    const { syncTightLayout, syncAllNavTypography, positionDropdownAboveBottomBar } = getHelpers();
    tryBuildSplitNav();
    syncTightLayout(document.getElementById(TOP_BAR_ID), document.getElementById(BOTTOM_BAR_ID));
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
    const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
    if (openMoreWrapper) {
      const openMoreDropdown = openMoreWrapper.querySelector('.split-more-dropdown');
      if (openMoreDropdown) positionDropdownAboveBottomBar(openMoreWrapper, openMoreDropdown);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resyncNavOnViewportChange);
  } else {
    resyncNavOnViewportChange();
  }

  window.addEventListener('load', () => {
    resyncNavOnViewportChange();
    setTimeout(() => getHelpers().syncAllNavTypography(), 180);
  });

  window.addEventListener('resize', () => {
    const { syncTightLayout, syncAllNavTypography, positionDropdownAboveBottomBar } = getHelpers();
    syncTightLayout(document.getElementById(TOP_BAR_ID), document.getElementById(BOTTOM_BAR_ID));
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
    const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
    if (openMoreWrapper) {
      const openMoreDropdown = openMoreWrapper.querySelector('.split-more-dropdown');
      if (openMoreDropdown) positionDropdownAboveBottomBar(openMoreWrapper, openMoreDropdown);
    }
    setTimeout(syncAllNavTypography, 120);
  });

  window.addEventListener('orientationchange', () => {
    const { syncTightLayout, syncAllNavTypography, positionDropdownAboveBottomBar } = getHelpers();
    syncTightLayout(document.getElementById(TOP_BAR_ID), document.getElementById(BOTTOM_BAR_ID));
    syncAllNavTypography();
    setTimeout(() => {
      window.splitNavSizeSync?.();
      syncAllNavTypography();
      window.positionSplitDownloadDropdown?.();
      const openMoreWrapper = document.querySelector('.split-more-wrapper.is-open');
      if (openMoreWrapper) {
        const openMoreDropdown = openMoreWrapper.querySelector('.split-more-dropdown');
        if (openMoreDropdown) positionDropdownAboveBottomBar(openMoreWrapper, openMoreDropdown);
      }
    }, 180);
  });

  window.addEventListener('pageshow', () => {
    getHelpers().syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
  });
})();