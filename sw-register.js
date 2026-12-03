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

  // Show (1) badge for initial download, large updates (>= 10 MB),
  // or completed small background updates waiting for refresh confirmation.
  function shouldShowBadge() {
    if (isBackgroundUpdating) return false;
    return isInitialDownloadNeeded() || isLargeUpdate() || pendingRefreshReady;
  }

  function ensureStyles() {
    if (document.getElementById('rorabina-offline-ui-styles')) return;
    const style = document.createElement('style');
    style.id = 'rorabina-offline-ui-styles';
    style.textContent = `
      .rorabina-offline-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        margin-left: 6px;
        border-radius: 999px;
        background: #d93025;
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        line-height: 1;
        vertical-align: middle;
      }
      .rorabina-offline-popover {
        position: fixed;
        top: 68px;
        right: 16px;
        z-index: 99999;
        width: 280px;
        max-width: calc(100vw - 32px);
        background: #ffffff;
        color: #1f2937;
        border: 1px solid rgba(0, 0, 0, 0.12);
        border-radius: 12px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
        padding: 14px;
        font-family: inherit;
      }
      .rorabina-offline-popover.is-compact {
        width: 240px;
        padding: 12px 14px;
      }
      .pwa-title {
        font-size: 14px;
        font-weight: 600;
        line-height: 1.4;
        margin-bottom: 10px;
      }
      .pwa-ready-text {
        font-size: 14px;
        font-weight: 400 !important;
        line-height: 1.45;
        margin-bottom: 0;
      }
      .pwa-subtext {
        font-size: 12px;
        font-weight: 400;
        color: #4b5563;
        margin-bottom: 12px;
        line-height: 1.4;
      }
      .pwa-btns {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      .pwa-btn {
        border: 1px solid #d1d5db;
        border-radius: 8px;
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        background: #f9fafb;
        color: #111827;
      }
      .pwa-btn.pwa-yes {
        background: #111827;
        border-color: #111827;
        color: #ffffff;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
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

  function syncUpdateBadge() {
    ensureStyles();
    const show = shouldShowBadge();
    findDownloadTriggers().forEach((trigger) => {
      let badge = trigger.querySelector('.rorabina-offline-badge');
      if (show) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'rorabina-offline-badge';
          badge.textContent = '1';
          trigger.appendChild(badge);
        }
      } else if (badge) {
        badge.remove();
      }
    });
  }

  function getHostContainer() {
    ensureStyles();
    let popover = document.getElementById('rorabina-offline-popover');
    if (!popover) {
      popover = document.createElement('div');
      popover.id = 'rorabina-offline-popover';
      popover.className = 'rorabina-offline-popover';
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

  function formatMb(bytes) {
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function renderReadyState(justCompleted) {
    ensureStyles();
    syncUpdateBadge();
    syncDropdownCompactMode(true);
    currentView = 'ready';
    const host = getHostContainer();
    host.innerHTML =
      '<div class="pwa-popover-box">' +
        `<div class="pwa-ready-text">${justCompleted ? 'Download complete. Ready for offline use!' : 'Ready for offline use!'}</div>` +
      '</div>';
  }

  function renderBackgroundUpdatingStatus() {
    ensureStyles();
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
    ensureStyles();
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
    ensureStyles();
    syncUpdateBadge();
    syncDropdownCompactMode(false);
    currentView = isUpdate ? 'update' : 'prompt';
    const sizeBytes = isUpdate ? getDeltaBytes() : getBundleBytes();
    const sizeText = sizeBytes > 0 ? ` (${formatMb(sizeBytes)})` : '';
    const promptLabel = isUpdate
      ? `Update available${sizeText}. Download for offline use?`
      : `Download site${sizeText} for offline use?`;

    const host = getHostContainer();
    host.innerHTML =
      '<div class="pwa-popover-box">' +
        `<div class="pwa-title">${promptLabel}</div>` +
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
      ensureStyles();
      syncDropdownCompactMode(true);
      currentView = 'progress';
      const host = getHostContainer();
      host.innerHTML =
        '<div class="pwa-popover-box">' +
          '<div class="pwa-title">Downloading for offline use...</div>' +
          '<div class="pwa-subtext">Preparing offline cache.</div>' +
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
  });

  window.rorabinaOfflineDialog = {
    onOpen: handleDownloadIconOpen,
    open: handleDownloadIconOpen,
    close: () => setDropdownOpen(false),
    refreshBadge: syncUpdateBadge
  };
})();