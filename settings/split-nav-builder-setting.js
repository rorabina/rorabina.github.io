// Standalone Web Setting: Split Navbar DOM Construction, Controls & Viewport Sync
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
        if (exceptWrapper && w === exceptWrapper) return;
        w.classList.remove('is-open');
        w.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
      });
  }

  function repositionOpenBottomPopovers(positionFn) {
    document
      .querySelectorAll(`#${BOTTOM_BAR_ID} .split-more-wrapper.is-open, #${BOTTOM_BAR_ID} .split-item-popover-wrapper.is-open`)
      .forEach((w) => {
        const pop = w.querySelector('.split-more-dropdown, .split-item-popover');
        if (pop) positionFn(w, pop);
      });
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
      extractIcon,
      normalizeLabelText,
      cleanText,
      isDedicatedBottomDropdown,
      getFallbackSubLinks,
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
      const mainHref = (mainLink && mainLink.getAttribute('href')) || '#';

      if (isDedicatedBottomDropdown(label, mainHref)) {
        const parsedSubLinks = dropLinks
          .map((a) => {
            const href = a.getAttribute('href');
            const text = normalizeLabelText(cleanText(a), href);
            return text && href ? { text, href, sourceEl: a } : null;
          })
          .filter(Boolean);
        const finalSubLinks = parsedSubLinks.length > 0 ? parsedSubLinks : getFallbackSubLinks(label, mainHref, mainLink || li);
        bottomItems.push({
          text: normalizeLabelText(cleanText(mainLink || li), mainHref),
          href: mainHref,
          iconHtml: extractIcon(mainLink || li),
          sourceEl: mainLink || li,
          subLinks: finalSubLinks
        });
        return;
      }

      if (dropLinks.length > 0 || label.includes('more')) {
        dropLinks.forEach((a) => {
          const href = a.getAttribute('href');
          const text = normalizeLabelText(cleanText(a), href);
          if (text && href) moreItems.push({ text, href, sourceEl: a });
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
      const itemLower = (item.text || '').toLowerCase();
      const hasSubLinks =
        (Array.isArray(item.subLinks) && item.subLinks.length > 0) ||
        isDedicatedBottomDropdown(itemLower, item.href);

      if (hasSubLinks) {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'split-item-popover-wrapper';

        const triggerBtn = document.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.className = 'split-nav-item';
        triggerBtn.setAttribute('aria-label', item.text);
        triggerBtn.setAttribute('title', item.text);
        triggerBtn.setAttribute('aria-expanded', 'false');
        copyTypography(item.sourceEl, triggerBtn, sampleLink);
        triggerBtn.innerHTML = `${item.iconHtml}<span class="split-item-text">${item.text}</span>`;

        const itemPopover = document.createElement('div');
        itemPopover.className = 'split-item-popover';
        populateItemPopover(itemPopover, itemWrapper, triggerBtn, item, sampleLink, sampleDropItem);

        triggerBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          downloadWrapper.classList.remove('is-open');
          downloadBtn.setAttribute('aria-expanded', 'false');
          closeAppearancePopovers();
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
      } else {
        const link = document.createElement('a');
        link.className = 'split-nav-item';
        link.href = item.href;
        link.setAttribute('aria-label', item.text);
        link.setAttribute('title', item.text);
        copyTypography(item.sourceEl, link, sampleLink);
        link.innerHTML = `${item.iconHtml}<span class="split-item-text">${item.text}</span>`;
        bottomRow.appendChild(link);
      }
    });

    const moreWrapper = document.createElement('div');
    moreWrapper.className = 'split-more-wrapper';
    moreWrapper.id = 'split-more-wrapper';

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'split-nav-item';
    moreBtn.setAttribute('aria-label', 'More menu');
    moreBtn.setAttribute('title', 'More');
    moreBtn.setAttribute('aria-expanded', 'false');
    copyTypography(sampleLink, moreBtn, brandTextSource);
    moreBtn.innerHTML =
      `<span class="split-mobirise-burger" aria-hidden="true"><span></span><span></span><span></span></span>` +
      `<span class="split-item-text">More</span>`;

    const moreDropdown = document.createElement('div');
    moreDropdown.className = 'split-more-dropdown';
    populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem);

    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadWrapper.classList.remove('is-open');
      downloadBtn.setAttribute('aria-expanded', 'false');
      closeAppearancePopovers();
      closeOtherBottomPopovers(moreWrapper);

      const isOpen = moreWrapper.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        populateMoreDropdown(moreDropdown, moreWrapper, moreBtn, bottomItems, moreItems, sampleLink, sampleDropItem);
        positionDropdownAboveBottomBar(moreWrapper, moreDropdown);
      }
    });

    if (!document.documentElement.dataset.splitNavDocBound) {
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

    syncAllNavTypography();
    window.splitNavSizeSync?.();
    window.rorabinaOfflineDialog?.bindHost?.();
    window.positionSplitDownloadDropdown?.();
    return true;
  }

  function tryBuildSplitNav(retries = 25) {
    if (!styleNavbarPill() && retries > 0) {
      setTimeout(() => tryBuildSplitNav(retries - 1), 100);
    }
  }

  function resyncNavOnViewportChange() {
    const { syncAllNavTypography, positionDropdownAboveBottomBar } = getHelpers();
    tryBuildSplitNav();
    syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
    repositionOpenBottomPopovers(positionDropdownAboveBottomBar);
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
    resyncNavOnViewportChange();
    setTimeout(() => getHelpers().syncAllNavTypography(), 120);
  });

  window.addEventListener('orientationchange', () => {
    resyncNavOnViewportChange();
    setTimeout(() => {
      window.splitNavSizeSync?.();
      resyncNavOnViewportChange();
    }, 180);
  });

  window.addEventListener('pageshow', () => {
    getHelpers().syncAllNavTypography();
    window.positionSplitDownloadDropdown?.();
  });
})();