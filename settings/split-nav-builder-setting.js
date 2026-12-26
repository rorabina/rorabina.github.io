// Standalone Web Setting: Split Navbar DOM Construction & Popover Controls
(function applySplitNavBuilderSetting() {
  const TOP_BAR_ID = 'split-top-nav-bar';
  const BOTTOM_BAR_ID = 'split-bottom-nav-bar';

  function getHelpers() {
    const glass = window.rorabinaGlassNav || {};
    const menus = window.rorabinaSplitNavMenus || {};
    return {
      closeAppearancePopovers: glass.closeAppearancePopovers || (() => {}),
      isAppearancePopoverVisible: glass.isAppearancePopoverVisible || (() => false),
      copyTypography: glass.copyTypography || (() => {}),
      syncAllNavTypography: glass.syncAllNavTypography || (() => {}),
      positionDropdownBelowTopBar: glass.positionDropdownBelowTopBar || (() => {}),
      positionDropdownAboveBottomBar: glass.positionDropdownAboveBottomBar || (() => {}),
      extractIcon: menus.extractIcon || (() => '<span class="split-item-icon">•</span>'),
      normalizeLabelText: menus.normalizeLabelText || ((t) => t),
      cleanText: menus.cleanText || (() => ''),
      isDedicatedBottomDropdown: menus.isDedicatedBottomDropdown || (() => false),
      getFallbackSubLinks: menus.getFallbackSubLinks || (() => []),
      renderFallbackChoice: menus.renderFallbackChoice || (() => {}),
      populateItemPopover: menus.populateItemPopover || (() => {}),
      populateMoreDropdown: menus.populateMoreDropdown || (() => {})
    };
  }

  function closeOtherBottomPopovers(exceptWrapper) {
    document
      .querySelectorAll(`#${BOTTOM_BAR_ID} .split-more-wrapper.is-open, #${BOTTOM_BAR_ID} .split-item-popover-wrapper.is-open`)
      .forEach((w) => {
        if (w === exceptWrapper) return;
        w.classList.remove('is-open');
        w.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
      });
  }

  function closeTopPopovers(closeAppearancePopovers) {
    const dw = document.getElementById('split-download-wrapper');
    const db = document.getElementById('split-download-toggle-btn');
    dw?.classList.remove('is-open');
    db?.setAttribute('aria-expanded', 'false');
    closeAppearancePopovers();
  }

  function createTriggerEl(tagName, id, ariaLabel, title, sourceEl, sampleLink, innerHtml) {
    const { copyTypography } = getHelpers();
    const el = document.createElement(tagName);
    if (id) el.id = id;
    el.className = 'split-nav-item';
    if (tagName === 'button') {
      el.type = 'button';
      el.setAttribute('aria-expanded', 'false');
    }
    if (ariaLabel) el.setAttribute('aria-label', ariaLabel);
    if (title) el.setAttribute('title', title);
    copyTypography(sourceEl, el, sampleLink);
    el.innerHTML = innerHtml;
    return el;
  }

  function parseSourceNav(nav, helpers) {
    const { normalizeLabelText, cleanText, isDedicatedBottomDropdown, getFallbackSubLinks, extractIcon } = helpers;
    const result = { mobileApp: null, offlineTrigger: null, darkModeItem: null, bottomItems: [], moreItems: [] };

    nav.querySelectorAll('.navbar-nav > .nav-item, .navbar-nav > li').forEach((li) => {
      const dropLinks = Array.from(li.querySelectorAll('.dropdown-menu a, .dropdown-item'));
      const mainLink = li.querySelector(':scope > a.nav-link, :scope > a, :scope > button');
      const label = cleanText(mainLink || li).toLowerCase();
      const mainHref = (mainLink && mainLink.getAttribute('href')) || '#';

      if (isDedicatedBottomDropdown(label, mainHref)) {
        const subLinks = dropLinks
          .map((a) => {
            const href = a.getAttribute('href');
            const text = normalizeLabelText(cleanText(a), href);
            return text && href ? { text, href, sourceEl: a } : null;
          })
          .filter(Boolean);
        result.bottomItems.push({
          text: normalizeLabelText(cleanText(mainLink || li), mainHref),
          href: mainHref,
          iconHtml: extractIcon(mainLink || li),
          sourceEl: mainLink || li,
          subLinks: subLinks.length > 0 ? subLinks : getFallbackSubLinks(label, mainHref, mainLink || li)
        });
        return;
      }

      if (dropLinks.length > 0 || label.includes('more')) {
        dropLinks.forEach((a) => {
          const href = a.getAttribute('href');
          const text = normalizeLabelText(cleanText(a), href);
          if (text && href) result.moreItems.push({ text, href, sourceEl: a });
        });
        return;
      }

      if (!mainLink) return;
      const item = {
        text: normalizeLabelText(cleanText(mainLink), mainHref),
        href: mainHref,
        iconHtml: extractIcon(mainLink),
        sourceEl: mainLink,
        subLinks: []
      };

      if (label.includes('mobile app')) result.mobileApp = item;
      else if (label === 'save' || label.includes('save offline') || label.includes('offline')) {
        result.offlineTrigger = { ...item, text: item.text || 'Save' };
      } else if (label.includes('dark mode') || label.includes('appearance')) result.darkModeItem = item;
      else result.bottomItems.push(item);
    });

    return result;
  }

  function bindDocumentOutsideClick(closeAppearancePopovers) {
    if (document.documentElement.dataset.splitNavDocBound) return;
    document.documentElement.dataset.splitNavDocBound = 'true';
    document.addEventListener('click', (e) => {
      document
        .querySelectorAll(`#${BOTTOM_BAR_ID} .split-more-wrapper.is-open, #${BOTTOM_BAR_ID} .split-item-popover-wrapper.is-open`)
        .forEach((w) => {
          if (!w.contains(e.target)) {
            w.classList.remove('is-open');
            w.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
          }
        });
      const dw = document.getElementById('split-download-wrapper');
      if (dw && !dw.contains(e.target)) {
        dw.classList.remove('is-open');
        document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
      }
      const darkBtnEl = document.getElementById('split-dark-mode-btn');
      const clickedAppearance = Array.from(
        document.querySelectorAll('#split-dark-mode-dropdown, .rorabina-glass-popover')
      ).some((pop) => pop.contains(e.target));
      if (darkBtnEl && !darkBtnEl.contains(e.target) && !clickedAppearance) {
        closeAppearancePopovers();
        darkBtnEl.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function extractBrandText(brandEl) {
    if (!brandEl) return '';
    const clone = brandEl.cloneNode(true);
    clone.querySelectorAll('img, svg, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"]').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function applyBrandMark(brandLabel, brandName, sourceEl) {
    const normalized = (brandName || '').trim().toLowerCase();
    if (normalized !== 'rorabina') {
      brandLabel.textContent = brandName;
      return;
    }

    const cs = sourceEl ? window.getComputedStyle(sourceEl) : null;
    const weight = cs?.fontWeight || '700';
    const numericWeight = Math.max(700, parseInt(weight, 10) || 700);

    brandLabel.innerHTML =
      '<span style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">Rorabina</span>' +
      '<sup class="split-brand-sup" aria-hidden="true">ro</sup>' +
      '<span class="split-brand-rest" aria-hidden="true">rabina</span>';

    brandLabel.style.setProperty('display', 'inline-flex', 'important');
    brandLabel.style.setProperty('align-items', 'baseline', 'important');
    brandLabel.style.setProperty('gap', '0', 'important');
    brandLabel.style.setProperty('line-height', '1', 'important');
    brandLabel.style.setProperty('letter-spacing', '0', 'important');
    brandLabel.style.setProperty('font-weight', String(numericWeight), 'important');

    const sup = brandLabel.querySelector('.split-brand-sup');
    const rest = brandLabel.querySelector('.split-brand-rest');
    if (sup) {
      sup.style.setProperty('position', 'relative', 'important');
      sup.style.setProperty('display', 'inline', 'important');
      sup.style.setProperty('vertical-align', 'baseline', 'important');
      sup.style.setProperty('top', '-0.38em', 'important');
      sup.style.setProperty('font-size', '0.62em', 'important');
      sup.style.setProperty('line-height', '1', 'important');
      sup.style.setProperty('letter-spacing', '0', 'important');
      sup.style.setProperty('margin', '0', 'important');
      sup.style.setProperty('padding', '0', 'important');
      sup.style.setProperty('font-weight', String(numericWeight), 'important');
      sup.style.setProperty('font-variation-settings', `"wght" ${numericWeight}`, 'important');
      sup.style.setProperty('font-synthesis', 'weight', 'important');
      sup.style.setProperty('-webkit-text-stroke', '0.35px currentColor', 'important');
      sup.style.setProperty('paint-order', 'stroke fill', 'important');
    }
    if (rest) {
      rest.style.setProperty('display', 'inline', 'important');
      rest.style.setProperty('line-height', '1', 'important');
      rest.style.setProperty('letter-spacing', '0', 'important');
      rest.style.setProperty('margin', '0', 'important');
      rest.style.setProperty('padding', '0', 'important');
      rest.style.setProperty('font-weight', String(numericWeight), 'important');
      rest.style.setProperty('font-variation-settings', `"wght" ${numericWeight}`, 'important');
      rest.style.setProperty('font-synthesis', 'weight', 'important');
    }
  }

  function styleNavbarPill() {
    const helpers = getHelpers();
    const {
      closeAppearancePopovers,
      isAppearancePopoverVisible,
      copyTypography,
      syncAllNavTypography,
      positionDropdownBelowTopBar,
      positionDropdownAboveBottomBar,
      isDedicatedBottomDropdown,
      renderFallbackChoice,
      populateItemPopover,
      populateMoreDropdown
    } = helpers;

    if (document.getElementById(TOP_BAR_ID) && document.getElementById(BOTTOM_BAR_ID)) {
      document.documentElement.classList.add('split-nav-ready');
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
    const brandName = extractBrandText(brandEl) || brandImg?.getAttribute('alt') || 'Rorabina';
    const sampleLink = nav.querySelector('.nav-link') || brandEl || nav;
    const brandTextSource = (brandEl && brandEl.querySelector('span, a')) || sampleLink || brandEl;
    const sampleDropItem = nav.querySelector('.dropdown-menu .dropdown-item, .dropdown-menu a') || sampleLink;

    const { mobileApp, offlineTrigger, darkModeItem, bottomItems, moreItems } = parseSourceNav(nav, helpers);

    const topBar = document.createElement('nav');
    topBar.id = TOP_BAR_ID;
    topBar.className = 'glass-nav-pill split-nav-pill';

    const brandGroup = document.createElement('a');
    brandGroup.className = 'split-brand-group';
    brandGroup.href = brandHref;
    brandGroup.setAttribute('aria-label', brandName);
    copyTypography(brandTextSource, brandGroup, sampleLink);
    if (brandImg?.getAttribute('src')) {
      const imgClone = document.createElement('img');
      imgClone.src = brandImg.getAttribute('src');
      imgClone.alt = brandName;
      brandGroup.appendChild(imgClone);
    }

    const brandLabel = document.createElement('span');
    brandLabel.className = 'split-brand-text';
    copyTypography(sampleLink, brandLabel, brandTextSource);
    applyBrandMark(brandLabel, brandName, sampleLink);
    brandGroup.appendChild(brandLabel);
    topBar.appendChild(brandGroup);

    const topRight = document.createElement('div');
    topRight.className = 'split-top-right';

    if (mobileApp) {
      const appBtn = createTriggerEl('a', '', '', '', mobileApp.sourceEl, sampleLink, `<span class="split-item-text">${mobileApp.text}</span>`);
      appBtn.href = mobileApp.href;
      topRight.appendChild(appBtn);
    }

    const downloadWrapper = document.createElement('div');
    downloadWrapper.className = 'split-download-wrapper';
    downloadWrapper.id = 'split-download-wrapper';

    const saveLabel = offlineTrigger?.text || 'Save';
    const downloadBtn = createTriggerEl(
      'button',
      'split-download-toggle-btn',
      saveLabel,
      saveLabel,
      offlineTrigger?.sourceEl || sampleLink,
      sampleLink,
      `${offlineTrigger?.iconHtml || '<span class="split-item-icon">⬇</span>'}<span class="split-update-badge" aria-hidden="true">1</span>`
    );

    const downloadDropdown = document.createElement('div');
    downloadDropdown.id = 'split-download-dropdown';
    downloadDropdown.className = 'split-download-dropdown';
    copyTypography(sampleDropItem || sampleLink, downloadDropdown, sampleLink);
    renderFallbackChoice(downloadDropdown);

    downloadBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !downloadWrapper.classList.contains('is-open');
      closeAppearancePopovers();
      closeOtherBottomPopovers(null);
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
      const darkLabel = darkModeItem.text || 'Appearance';
      const darkBtn = createTriggerEl(
        'button',
        'split-dark-mode-btn',
        darkLabel,
        darkLabel,
        darkModeItem.sourceEl,
        sampleLink,
        darkModeItem.iconHtml || '<span class="split-item-icon">◐</span>'
      );
      darkBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        downloadWrapper.classList.remove('is-open');
        downloadBtn.setAttribute('aria-expanded', 'false');
        closeOtherBottomPopovers(null);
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
      const hasSubLinks =
        (Array.isArray(item.subLinks) && item.subLinks.length > 0) ||
        isDedicatedBottomDropdown((item.text || '').toLowerCase(), item.href);

      if (!hasSubLinks) {
        const link = createTriggerEl('a', '', item.text, item.text, item.sourceEl, sampleLink, `${item.iconHtml}<span class="split-item-text">${item.text}</span>`);
        link.href = item.href;
        bottomRow.appendChild(link);
        return;
      }

      const itemWrapper = document.createElement('div');
      itemWrapper.className = 'split-item-popover-wrapper';
      const triggerBtn = createTriggerEl(
        'button',
        '',
        item.text,
        item.text,
        item.sourceEl,
        sampleLink,
        `${item.iconHtml}<span class="split-item-text">${item.text}</span><span class="split-caret-arrow" aria-hidden="true"></span>`
      );
      const itemPopover = document.createElement('div');
      itemPopover.className = 'split-item-popover';
      populateItemPopover(itemPopover, itemWrapper, triggerBtn, item, sampleLink, sampleDropItem);

      triggerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeTopPopovers(closeAppearancePopovers);
        closeOtherBottomPopovers(itemWrapper);
        const isOpen = itemWrapper.classList.toggle('is-open');
        triggerBtn.setAttribute('aria-expanded', String(isOpen));
        if (isOpen) {
          populateItemPopover(itemPopover, itemWrapper, triggerBtn, item, sampleLink, sampleDropItem);
          positionDropdownAboveBottomBar(itemWrapper, itemPopover);
        }
      });

      itemWrapper.appendChild(triggerBtn);
      itemWrapper.appendChild(itemPopover);
      bottomRow.appendChild(itemWrapper);
    });

    const moreWrapper = document.createElement('div');
    moreWrapper.className = 'split-more-wrapper';
    moreWrapper.id = 'split-more-wrapper';

    const moreBtn = createTriggerEl(
      'button',
      '',
      'More menu',
      'More',
      sampleLink,
      brandTextSource,
      '<span class="split-mobirise-burger" aria-hidden="true"><span></span><span></span><span></span></span><span class="split-item-text">More</span>'
    );

    const moreDropdown = document.createElement('div');
    moreDropdown.className = 'split-more-dropdown';
    populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem);

    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeTopPopovers(closeAppearancePopovers);
      closeOtherBottomPopovers(moreWrapper);
      const isOpen = moreWrapper.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem);
        positionDropdownAboveBottomBar(moreWrapper, moreDropdown);
      }
    });

    bindDocumentOutsideClick(closeAppearancePopovers);

    moreWrapper.appendChild(moreBtn);
    moreWrapper.appendChild(moreDropdown);
    bottomRow.appendChild(moreWrapper);
    bottomBar.appendChild(bottomRow);

    if (document.body) {
      document.body.appendChild(topBar);
      document.body.appendChild(bottomBar);
      document.documentElement.classList.add('split-nav-ready');
    }

    syncAllNavTypography();
    window.splitNavSizeSync?.();
    window.rorabinaOfflineDialog?.bindHost?.();
    window.positionSplitDownloadDropdown?.();
    return true;
  }

  window.rorabinaSplitNavBuilder = {
    topBarId: TOP_BAR_ID,
    bottomBarId: BOTTOM_BAR_ID,
    styleNavbarPill
  };
})();