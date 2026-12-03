/* global __PWA_BUNDLE_BYTES__ */
(function () {
  'use strict';

  const SMALL_UPDATE_MAX_BYTES = 10 * 1024 * 1024; // Strictly less than 10 MB auto-downloads silently
  const STORAGE_KEYS = {
    installedBytes: 'rorabina_pwa_installed_bytes_v1',
    offlineReady: 'rorabina_pwa_offline_ready_v1',
    pendingRefresh: 'rorabina_pwa_pending_refresh_v1'
  };

  let isBackgroundUpdating = false;
  let pendingRefreshReady = readBoolStorage(STORAGE_KEYS.pendingRefresh);
  let pendingUpdateReg = null;
  let activeRegistration = null;
  let dropdownOpen = false;
  let currentView = 'idle';
  let isReloadingForUpdate = false;
  let monitorTimer = null;

  function readBoolStorage(key) {
    try {
      return localStorage.getItem(key) === '1';
    } catch (_) {
      return false;
    }
  }

  function writeBoolStorage(key, value) {
    try {
      if (value) {
        localStorage.setItem(key, '1');
      } else {
        localStorage.removeItem(key);
      }
    } catch (_) {}
  }

  function readInstalledBytes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.installedBytes);
      const parsed = raw ? Number(raw) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch (_) {
      return 0;
    }
  }

  function writeInstalledBytes(bytes) {
    try {
      if (typeof bytes === 'number' && Number.isFinite(bytes) && bytes > 0) {
        localStorage.setItem(STORAGE_KEYS.installedBytes, String(Math.round(bytes)));
      }
    } catch (_) {}
  }

  function getBundleBytes() {
    if (typeof window.__PWA_BUNDLE_BYTES__ === 'number' && window.__PWA_BUNDLE_BYTES__ > 0) {
      return window.__PWA_BUNDLE_BYTES__;
    }
    return 0;
  }

  function formatBundleSize(bytes) {
    if (!bytes || bytes <= 0) return 'size unavailable';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) {
      return `${mb.toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function getDeltaBytes() {
    const bundleBytes = getBundleBytes();
    const installedBytes = readInstalledBytes();
    if (!bundleBytes || !installedBytes) return 0;
    return Math.max(0, bundleBytes - installedBytes);
  }

  function isOfflineReady() {
    return readBoolStorage(STORAGE_KEYS.offlineReady) || readInstalledBytes() > 0;
  }

  function isInitialDownloadNeeded() {
    return !isOfflineReady();
  }

  function hasAvailableUpdate() {
    if (!isOfflineReady()) return false;
    const bundleBytes = getBundleBytes();
    const installedBytes = readInstalledBytes();
    if (!bundleBytes || !installedBytes) return false;
    return bundleBytes !== installedBytes;
  }

  function isSmallBackgroundUpdate() {
    const delta = getDeltaBytes();
    return hasAvailableUpdate() && delta > 0 && delta < SMALL_UPDATE_MAX_BYTES;
  }

  function isLargeUpdate() {
    const delta = getDeltaBytes();
    return hasAvailableUpdate() && delta >= SMALL_UPDATE_MAX_BYTES;
  }

  // Only show the (1) badge when initial download is needed, a >= 10 MB update awaits confirmation,
  // or a small (< 10 MB) background download finished and is waiting for refresh confirmation.
  function shouldShowBadge() {
    if (isBackgroundUpdating) return false;
    return isInitialDownloadNeeded() || isLargeUpdate() || pendingRefreshReady;
  }

  function ensureNormalReadyFont() {
    if (document.getElementById('rorabina-ready-font-normal')) return;
    const style = document.createElement('style');
    style.id = 'rorabina-ready-font-normal';
    style.textContent = `
      .pwa-ready-text,
      [data-pwa-ready="true"],
      .pwa-popover-box .pwa-ready-text {
        font-weight: 400 !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function normalizeReadyTextElements() {
    ensureNormalReadyFont();
    document.querySelectorAll('*').forEach((el) => {
      if (el.children.length === 0 && typeof el.textContent === 'string') {
        const txt = el.textContent.trim();
        if (txt === 'Ready for offline use!' || txt === 'Download complete. Ready for offline use!') {
          el.classList.add('pwa-ready-text');
          el.style.setProperty('font-weight', '400', 'important');
        }
      }
    });
  }

  function findDownloadTriggers() {
    const selectors = [
      '[data-offline-download]',
      '#offline-download-btn',
      '.offline-download-trigger',
      'a[href*="offline"]',
      'button[aria-label*="offline" i]',
      'a[aria-label*="offline" i]'
    ];
    const matches = new Set();
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => matches.add(el));
    });
    return Array.from(matches);
  }

  // Preserves your existing badge element and placement instead of creating a new red pill
  function syncUpdateBadge() {
    const show = shouldShowBadge();
    findDownloadTriggers().forEach((trigger) => {
      const existingBadge =
        trigger.querySelector('.badge, .notification-badge, [data-badge], span:not(:first-child)') ||
        trigger.nextElementSibling;
      if (existingBadge && existingBadge !== trigger) {
        existingBadge.style.display = show ? '' : 'none';
        if (show && (!existingBadge.textContent || existingBadge.textContent.trim() === '')) {
          existingBadge.textContent = '1';
        }
      }
    });
  }

  function getHostContainer() {
    let popover = document.getElementById('rorabina-offline-popover');
    if (!popover) {
      popover = document.createElement('div');
      popover.id = 'rorabina-offline-popover';
      popover.style.display = 'none';
      document.body.appendChild(popover);
    }
    return popover;
  }

  function syncDropdownCompactMode(isCompact) {
    const host = getHostContainer();
    host.classList.toggle('is-compact', Boolean(isCompact));
  }

  function setDropdownOpen(open) {
    dropdownOpen = Boolean(open);
    const host = getHostContainer();
    host.style.display = dropdownOpen ? 'block' : 'none';
  }

  function isDropdownOpen() {
    return dropdownOpen;
  }

  function renderReadyState(justCompleted) {
    ensureNormalReadyFont();
    syncUpdateBadge();
    syncDropdownCompactMode(true);
    currentView = 'ready';
    const host = getHostContainer();
    const msg = justCompleted ? 'Download complete. Ready for offline use!' : 'Ready for offline use!';
    host.innerHTML =
      '<div class="pwa-popover-box">' +
        `<div class="pwa-ready-text" style="font-weight: 400 !important;">${msg}</div>` +
      '</div>';
    normalizeReadyTextElements();
  }

  function renderBackgroundUpdatingStatus() {
    syncUpdateBadge();
    syncDropdownCompactMode(true);
    currentView = 'background_updating';
    const host = getHostContainer();
    host.innerHTML =
      '<div class="pwa-popover-box">' +
        '<div class="pwa-title">Updating offline cache...</div>' +
        '<div class="pwa-subtext">Downloading small update in the background.</div>' +
      '</div>';
  }

  function renderRefreshPrompt() {
    syncUpdateBadge();
    syncDropdownCompactMode(false);
    currentView = 'refresh_ready';
    const host = getHostContainer();
    host.innerHTML =
      '<div class="pwa-popover-box">' +
        '<div class="pwa-title">Update complete, refresh the page?</div>' +
        '<div class="pwa-btns">' +
          '<button type="button" class="pwa-btn pwa-no">No</button>' +
          '<button type="button" class="pwa-btn pwa-yes">Yes</button>' +
        '</div>' +
      '</div>';

    const noBtn = host.querySelector('.pwa-no');
    const yesBtn = host.querySelector('.pwa-yes');

    if (noBtn) {
      noBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pendingRefreshReady = false;
        writeBoolStorage(STORAGE_KEYS.pendingRefresh, false);
        syncUpdateBadge();
        setDropdownOpen(false);
      });
    }

    if (yesBtn) {
      yesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        applyConfirmedRefresh();
      });
    }
  }

  function renderChoiceDialog(isUpdate) {
    syncUpdateBadge();
    syncDropdownCompactMode(false);
    currentView = isUpdate ? 'update' : 'prompt';
    const totalSizeLabel = formatBundleSize(getBundleBytes());
    const deltaLabel = formatBundleSize(getDeltaBytes());
    const titleText = isUpdate ? 'Update Available for Offline Use?' : 'Download for Offline Use?';
    const subtextText = isUpdate
      ? `Update size: ${deltaLabel} (Total bundle size: ${totalSizeLabel}).`
      : `Offline bundle size: ${totalSizeLabel}.`;

    const host = getHostContainer();
    host.innerHTML =
      '<div class="pwa-popover-box">' +
        `<div class="pwa-title">${titleText}</div>` +
        `<div class="pwa-subtext">${subtextText}</div>` +
        '<div class="pwa-btns">' +
          '<button type="button" class="pwa-btn pwa-no">No</button>' +
          '<button type="button" class="pwa-btn pwa-yes">Yes</button>' +
        '</div>' +
      '</div>';

    const noBtn = host.querySelector('.pwa-no');
    const yesBtn = host.querySelector('.pwa-yes');

    if (noBtn) {
      noBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setDropdownOpen(false);
      });
    }

    if (yesBtn) {
      yesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startDownloadFlow(false, true);
      });
    }
  }

  function applyConfirmedRefresh() {
    pendingRefreshReady = false;
    isBackgroundUpdating = false;
    writeBoolStorage(STORAGE_KEYS.pendingRefresh, false);
    const bundleBytes = getBundleBytes();
    if (bundleBytes > 0) {
      writeInstalledBytes(bundleBytes);
    }
    syncUpdateBadge();

    const waitingSw =
      (pendingUpdateReg && pendingUpdateReg.waiting) ||
      (activeRegistration && activeRegistration.waiting);

    if (waitingSw) {
      waitingSw.postMessage({ type: 'SKIP_WAITING' });
    } else if (!isReloadingForUpdate) {
      isReloadingForUpdate = true;
      window.location.reload();
    }
  }

  function finishMonitor(wasBackgroundSmallUpdate, showProgressBox) {
    if (monitorTimer) {
      clearTimeout(monitorTimer);
      monitorTimer = null;
    }

    const bundleBytes = getBundleBytes();
    if (bundleBytes > 0) {
      writeInstalledBytes(bundleBytes);
    }
    writeBoolStorage(STORAGE_KEYS.offlineReady, true);
    isBackgroundUpdating = false;

    if (wasBackgroundSmallUpdate && !showProgressBox) {
      pendingRefreshReady = true;
      writeBoolStorage(STORAGE_KEYS.pendingRefresh, true);
      syncUpdateBadge();
      if (isDropdownOpen()) {
        renderRefreshPrompt();
      }
      return;
    }

    pendingRefreshReady = false;
    writeBoolStorage(STORAGE_KEYS.pendingRefresh, false);
    syncUpdateBadge();
    if (showProgressBox || isDropdownOpen()) {
      renderReadyState(true);
    }
  }

  function startDownloadFlow(isBackgroundSmallUpdate, showProgressBox) {
    if (showProgressBox) {
      setDropdownOpen(true);
      syncDropdownCompactMode(true);
      currentView = 'progress';
      const host = getHostContainer();
      host.innerHTML =
        '<div class="pwa-popover-box">' +
          '<div class="pwa-title">Downloading for offline use...</div>' +
          `<div class="pwa-subtext">Bundle size: ${formatBundleSize(getBundleBytes())}.</div>` +
        '</div>';
    }

    const warmAssets = async () => {
      try {
        if ('caches' in window) {
          const cache = await caches.open('rorabina-offline-user-v1');
          const targets = ['./', './index.html', './manifest.json'];
          await Promise.allSettled(targets.map((url) => cache.add(url)));
        }
      } catch (_) {}
      finishMonitor(isBackgroundSmallUpdate, showProgressBox);
    };

    monitorTimer = setTimeout(warmAssets, isBackgroundSmallUpdate ? 400 : 700);
  }

  function handleDetectedUpdate(reg) {
    if (reg) {
      pendingUpdateReg = reg;
      activeRegistration = reg;
    }

    if (isSmallBackgroundUpdate()) {
      isBackgroundUpdating = true;
      pendingRefreshReady = false;
      writeBoolStorage(STORAGE_KEYS.pendingRefresh, false);
      syncUpdateBadge();
      startDownloadFlow(true, false);
      return;
    }

    isBackgroundUpdating = false;
    syncUpdateBadge();
  }

  function handleDownloadIconOpen() {
    setDropdownOpen(true);

    if (pendingRefreshReady) {
      renderRefreshPrompt();
      return;
    }

    if (isBackgroundUpdating) {
      renderBackgroundUpdatingStatus();
      return;
    }

    if (isLargeUpdate()) {
      renderChoiceDialog(true);
      return;
    }

    if (isInitialDownloadNeeded()) {
      renderChoiceDialog(false);
      return;
    }

    renderReadyState(false);
  }

  function bindTriggers() {
    findDownloadTriggers().forEach((trigger) => {
      if (trigger.dataset.rorabinaOfflineBound === '1') return;
      trigger.dataset.rorabinaOfflineBound = '1';
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDropdownOpen() && currentView !== 'background_updating' && currentView !== 'refresh_ready') {
          setDropdownOpen(false);
          return;
        }
        handleDownloadIconOpen();
      });
    });
  }

  document.addEventListener('click', (e) => {
    const popover = document.getElementById('rorabina-offline-popover');
    if (!dropdownOpen || !popover) return;
    const clickedInsidePopover = popover.contains(e.target);
    const clickedTrigger = findDownloadTriggers().some((el) => el.contains(e.target));
    if (!clickedInsidePopover && !clickedTrigger) {
      setDropdownOpen(false);
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (isReloadingForUpdate) return;
      isReloadingForUpdate = true;
      window.location.reload();
    });

    window.addEventListener('load', () => {
      bindTriggers();
      syncUpdateBadge();

      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          activeRegistration = reg;
          if (reg.waiting) {
            pendingUpdateReg = reg;
          }

          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                handleDetectedUpdate(reg);
              }
            });
          });

          if (hasAvailableUpdate()) {
            handleDetectedUpdate(reg);
          }
        })
        .catch(() => {});
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindTriggers();
    syncUpdateBadge();
    normalizeReadyTextElements();
  });

  window.rorabinaOfflineDialog = {
    onOpen: handleDownloadIconOpen,
    open: handleDownloadIconOpen,
    close: () => setDropdownOpen(false),
    refreshBadge: syncUpdateBadge
  };
})();