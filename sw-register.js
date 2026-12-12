/**
 * Rorabina Service Worker Controller
 * Coordinates cache management, offline UI, cancellation/deletion cleanup, and service worker lifecycle updates.
 */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    const OPT_IN_KEY = "pwa_offline_opt_in";
    const CACHED_VERSION_KEY = "pwa_cached_bundle_version";
    const CACHED_FILES_KEY = "pwa_cached_manifest_files";
    const APP_PAGE_URL = "app.html";
    const SMALL_UPDATE_LIMIT_BYTES = 10 * 1024 * 1024; // Strictly under 10 MB

    const cacheMgr = window.rorabinaCacheManager;
    const ui = window.rorabinaOfflineUi;
    if (!cacheMgr || !ui) return;

    let checkInterval = null;
    let isMonitoring = false;
    let swInstalled = false;
    let pendingUpdateReg = null;
    let userDismissedPopover = false;
    let isBackgroundUpdating = false;
    let pendingRefreshReady = false;
    let currentView = "prompt";
    let currentProgressLabel = "Saving for offline use...";
    let latestProgress = { doneBytes: 0, totalBytes: 0, pct: 0 };
    let activeRegistration = null;

    const allowAutoOpen = () => !userDismissedPopover;

    function isAppShellContext() {
      const standaloneDisplay =
        window.matchMedia &&
        (window.matchMedia("(display-mode: standalone)").matches ||
          window.matchMedia("(display-mode: fullscreen)").matches ||
          window.matchMedia("(display-mode: minimal-ui)").matches ||
          window.matchMedia("(display-mode: window-controls-overlay)").matches);
      const iosStandalone = Boolean(window.navigator && window.navigator.standalone);
      const androidTwa =
        typeof document.referrer === "string" && document.referrer.startsWith("android-app://");
      const nativeShell =
        Boolean(window.Capacitor) ||
        Boolean(window.cordova) ||
        Boolean(window.__RORABINA_NATIVE_APP__);
      return Boolean(standaloneDisplay || iosStandalone || androidTwa || nativeShell);
    }

    function hasAvailableUpdate() {
      if (!isAppShellContext()) return false;
      if (cacheMgr.isInitialDownloadNeeded()) return false;
      if (pendingRefreshReady) return true;
      const state = cacheMgr.getState();
      const cachedVer = localStorage.getItem(CACHED_VERSION_KEY) || "";
      if (state.bundleVersion && cachedVer && cachedVer !== state.bundleVersion) return true;
      if (state.changedFilePaths && state.changedFilePaths.size > 0) return true;
      return false;
    }

    function isSmallBackgroundUpdate(bytes) {
      const size = typeof bytes === "number" ? bytes : cacheMgr.getState().deltaBytes;
      return size > 0 && size < SMALL_UPDATE_LIMIT_BYTES;
    }

    function syncBadge() {
      const btn = document.getElementById("split-download-toggle-btn");
      if (!btn) return;
      if (!isAppShellContext()) {
        btn.classList.remove("has-update");
        return;
      }
      if (isBackgroundUpdating) {
        btn.classList.remove("has-update");
        return;
      }
      const show = cacheMgr.isInitialDownloadNeeded() || hasAvailableUpdate();
      btn.classList.toggle("has-update", show);
    }

    function applyReadyFontStyle() {
      if (document.getElementById("rorabina-ready-normal-font-style")) return;
      const style = document.createElement("style");
      style.id = "rorabina-ready-normal-font-style";
      style.textContent = `
        #split-download-dropdown .pwa-ready-text,
        #pwa-cache-status .pwa-ready-text,
        .pwa-ready-text {
          font-weight: 400 !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    }

    function renderInitialDownloadDialog(autoShow) {
      applyReadyFontStyle();
      ui.ensureStyles();
      ui.syncCompactMode?.(false);
      currentView = "prompt";
      const totalBytes = cacheMgr.getStableTotalBytes();
      const sizeLabel = totalBytes > 0 ? cacheMgr.formatSize(totalBytes) : "";
      ui.renderDownloadPrompt(Boolean(autoShow), allowAutoOpen(), sizeLabel, () => {
        userDismissedPopover = false;
        localStorage.setItem(OPT_IN_KEY, "yes");
        startInitialOfflineDownload(activeRegistration, true);
      });
    }

    async function handleCancelOrDelete(reason) {
      if (checkInterval) {
        clearInterval(checkInterval);
        checkInterval = null;
      }
      isMonitoring = false;
      isBackgroundUpdating = false;
      pendingRefreshReady = false;
      pendingUpdateReg = null;
      swInstalled = false;
      latestProgress = { doneBytes: 0, totalBytes: 0, pct: 0 };

      if (reason === "cancel" && cacheMgr.cancelOfflineDownload) {
        await cacheMgr.cancelOfflineDownload();
      } else if (cacheMgr.deleteOfflineFiles) {
        await cacheMgr.deleteOfflineFiles();
      }

      ui.setOpen(false, false);
      renderInitialDownloadDialog(false);
      syncBadge();
    }

    function renderBrowserAppRedirectDialog(autoShow) {
      applyReadyFontStyle();
      ui.ensureStyles();
      if (typeof ui.syncCompactMode === "function") {
        ui.syncCompactMode(false);
      } else {
        document.getElementById("split-download-dropdown")?.classList.remove("is-ready-compact");
      }
      currentView = "browser_app_prompt";
      const dropdown = document.getElementById("split-download-dropdown");
      const wrapper = document.getElementById("split-download-wrapper");
      const btn = document.getElementById("split-download-toggle-btn");
      const fallback = document.getElementById("pwa-cache-status");
      const host = dropdown && wrapper ? dropdown : fallback;
      if (!host) return;
      host.innerHTML =
        `<div class="pwa-popover-box">` +
          `<div class="pwa-title">Dedicated App Feature</div>` +
          `<div class="pwa-desc"><span>Downloading for offline use is available on the Rorabina app.</span></div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-no">Close</button>` +
            `<button type="button" class="pwa-btn pwa-yes pwa-go-app">Download App</button>` +
          `</div>` +
        `</div>`;
      host.querySelector(".pwa-no")?.addEventListener("click", (e) => {
        e.stopPropagation();
        userDismissedPopover = true;
        if (wrapper) wrapper.classList.remove("is-open");
        if (btn) btn.setAttribute("aria-expanded", "false");
        if (host.id === "pwa-cache-status") host.style.display = "none";
      });
      host.querySelector(".pwa-go-app")?.addEventListener("click", (e) => {
        e.stopPropagation();
        window.location.href = APP_PAGE_URL;
      });
      if (autoShow && allowAutoOpen()) {
        if (wrapper && dropdown) {
          wrapper.classList.add("is-open");
          if (btn) btn.setAttribute("aria-expanded", "true");
          ui.positionDropdown?.();
        } else if (host.id === "pwa-cache-status") {
          host.style.display = "block";
        }
      }
    }

    function renderRefreshConfirmation(autoShow) {
      applyReadyFontStyle();
      ui.ensureStyles();
      if (typeof ui.syncCompactMode === "function") {
        ui.syncCompactMode(false);
      } else {
        document.getElementById("split-download-dropdown")?.classList.remove("is-ready-compact");
      }
      currentView = "refresh";
      const dropdown = document.getElementById("split-download-dropdown");
      const wrapper = document.getElementById("split-download-wrapper");
      const btn = document.getElementById("split-download-toggle-btn");
      const fallback = document.getElementById("pwa-cache-status");
      const host = dropdown && wrapper ? dropdown : fallback;
      if (!host) return;
      host.innerHTML =
        `<div class="pwa-popover-box">` +
          `<div class="pwa-title">Update complete, refresh the page?</div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-no">No</button>` +
            `<button type="button" class="pwa-btn pwa-yes">Yes</button>` +
          `</div>` +
        `</div>`;
      host.querySelector(".pwa-no")?.addEventListener("click", (e) => {
        e.stopPropagation();
        pendingRefreshReady = false;
        syncBadge();
        ui.setOpen(false, true, () => {
          userDismissedPopover = true;
        });
      });
      host.querySelector(".pwa-yes")?.addEventListener("click", (e) => {
        e.stopPropagation();
        pendingRefreshReady = false;
        syncBadge();
        cacheMgr.activateWaitingWorkerAndReload(pendingUpdateReg);
      });
      if (autoShow && allowAutoOpen()) {
        ui.setOpen(true, false);
      }
    }

    document.addEventListener("click", (e) => {
      const wrapper = document.getElementById("split-download-wrapper");
      if (wrapper?.classList.contains("is-open") && !wrapper.contains(e.target)) {
        ui.setOpen(false, true, () => {
          userDismissedPopover = true;
        });
      }
    });

    async function finishMonitor(isUpdate, explicitTotal, wasSilentBackground) {
      clearInterval(checkInterval);
      checkInterval = null;
      if (!isMonitoring && !isBackgroundUpdating) return;
      isMonitoring = false;
      isBackgroundUpdating = false;
      await cacheMgr.computeProgressSnapshot(isUpdate);
      cacheMgr.persistCompletedCacheState();
      const completedBytes =
        typeof explicitTotal === "number" ? explicitTotal : cacheMgr.getState().deltaBytes;

      if (isUpdate) {
        pendingRefreshReady = true;
        syncBadge();
        renderRefreshConfirmation(!wasSilentBackground);
        return;
      }

      pendingRefreshReady = false;
      pendingUpdateReg = null;
      currentView = "ready";
      syncBadge();
      applyReadyFontStyle();

      const onDeleteAction = () => handleCancelOrDelete("delete");
      if (completedBytes < cacheMgr.MB_BYTES) {
        ui.renderReady(false, allowAutoOpen(), onDeleteAction);
        return;
      }
      ui.renderReady(true, allowAutoOpen(), onDeleteAction);
      setTimeout(() => {
        if (currentView === "ready") {
          ui.setOpen(false, false);
        }
      }, 1800);
    }

    function startMonitor(isUpdate, showProgressBox, wasSilentBackground) {
      swInstalled = false;
      isMonitoring = true;
      currentView = "progress";
      currentProgressLabel = isUpdate ? "Downloading update..." : "Saving for offline use...";
      const initialTotal = isUpdate
        ? cacheMgr.getState().deltaBytes || cacheMgr.getStableTotalBytes()
        : cacheMgr.getStableTotalBytes();
      latestProgress = { doneBytes: 0, totalBytes: initialTotal, pct: 0 };

      const onCancelAction = () => handleCancelOrDelete("cancel");

      if (showProgressBox && !wasSilentBackground) {
        ui.renderProgress(
          currentProgressLabel,
          cacheMgr.formatSize(0),
          cacheMgr.formatSize(initialTotal),
          0,
          onCancelAction
        );
        ui.setOpen(true, false);
      }

      const tick = async () => {
        if (!isMonitoring) return;
        const snap = await cacheMgr.computeProgressSnapshot(isUpdate);
        if (!isMonitoring) return;
        latestProgress = snap;
        if (showProgressBox && !wasSilentBackground) {
          ui.updateProgressValues(
            cacheMgr.formatSize(snap.doneBytes),
            cacheMgr.formatSize(snap.totalBytes),
            snap.pct
          );
        }
        if (swInstalled && snap.pct >= 100) {
          await finishMonitor(isUpdate, snap.totalBytes, wasSilentBackground);
        }
      };

      tick();
      checkInterval = setInterval(tick, 350);
    }

    async function startInitialOfflineDownload(reg, showProgressBox) {
      cacheMgr.beginDownloadSession();
      await cacheMgr.refreshManifestMeta();
      startMonitor(false, showProgressBox, false);
      await cacheMgr.warmAppCache(false);
      if (reg && reg.installing) {
        reg.installing.addEventListener("statechange", (e) => {
          if (e.target.state === "installed") {
            swInstalled = true;
          }
        });
      }
      swInstalled = true;
      await finishMonitor(false, cacheMgr.getStableTotalBytes(), false);
    }

    document.getElementById("split-download-toggle-btn")?.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (!isAppShellContext()) {
        const willOpen = !ui.isOpen();
        if (willOpen) {
          userDismissedPopover = false;
          renderBrowserAppRedirectDialog(true);
        } else {
          ui.setOpen(false, true, () => {
            userDismissedPopover = true;
          });
        }
        return;
      }

      if (isMonitoring) {
        if (!ui.isOpen()) {
          ui.renderProgress(
            currentProgressLabel,
            cacheMgr.formatSize(latestProgress.doneBytes),
            cacheMgr.formatSize(latestProgress.totalBytes),
            latestProgress.pct,
            () => handleCancelOrDelete("cancel")
          );
          ui.setOpen(true, false);
        } else {
          ui.setOpen(false, true);
        }
        return;
      }

      if (pendingRefreshReady) {
        if (!ui.isOpen()) {
          renderRefreshConfirmation(true);
        } else {
          ui.setOpen(false, true);
        }
        return;
      }

      if (!cacheMgr.isInitialDownloadNeeded()) {
        if (!ui.isOpen()) {
          applyReadyFontStyle();
          ui.renderReady(true, true, () => handleCancelOrDelete("delete"));
        } else {
          ui.setOpen(false, true);
        }
        return;
      }

      if (!ui.isOpen()) {
        userDismissedPopover = false;
        await cacheMgr.refreshManifestMeta();
        renderInitialDownloadDialog(true);
      } else {
        ui.setOpen(false, true);
      }
    });

    cacheMgr.onChange((ev) => {
      if (ev === "deleted" || ev === "cancelled") {
        renderInitialDownloadDialog(false);
        syncBadge();
      }
    });

    try {
      await cacheMgr.refreshManifestMeta();
      const reg = await navigator.serviceWorker.register("sw.js", { scope: "./" });
      activeRegistration = reg;
      syncBadge();
      if (!cacheMgr.isInitialDownloadNeeded()) {
        renderInitialDownloadDialog(false);
      }
    } catch (_) {}
  });
}