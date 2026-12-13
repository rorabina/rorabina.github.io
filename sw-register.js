/**
 * Rorabina Service Worker Controller
 * Coordinates cache management, offline UI, download cancellation, and service worker lifecycle updates.
 */
if ("serviceWorker" in navigator) {
  (function bootstrapOfflineController() {
    const OPT_IN_KEY = "pwa_offline_opt_in";
    const CACHED_VERSION_KEY = "pwa_cached_bundle_version";
    const APP_PAGE_URL = "app.html";
    const SMALL_UPDATE_LIMIT_BYTES = 10 * 1024 * 1024;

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

    function clearReadyState() {
      if (currentView === "ready") {
        currentView = "prompt";
      }
      ui.renderReady?.();
    }

    function renderInitialDownloadDialog(autoShow) {
      ui.ensureStyles();
      ui.syncCompactMode?.(false);
      currentView = "prompt";
      const totalBytes = cacheMgr.getStableTotalBytes();
      const sizeLabel = totalBytes > 0 ? cacheMgr.formatSize(totalBytes) : "";
      ui.renderDownloadPrompt(Boolean(autoShow), true, sizeLabel, () => {
        userDismissedPopover = false;
        try {
          localStorage.setItem(OPT_IN_KEY, "yes");
        } catch (_) {}
        startInitialOfflineDownload(activeRegistration, true);
      });
    }

    async function handleCancelActiveDownload() {
      if (checkInterval) {
        clearInterval(checkInterval);
        checkInterval = null;
      }
      isMonitoring = false;
      isBackgroundUpdating = false;
      swInstalled = false;
      latestProgress = { doneBytes: 0, totalBytes: 0, pct: 0 };

      if (typeof cacheMgr.cancelOfflineDownload === "function") {
        await cacheMgr.cancelOfflineDownload();
      }

      currentView = "prompt";
      ui.setOpen(false, false);
      syncBadge();
    }

    function renderBrowserAppRedirectDialog(autoShow) {
      ui.ensureStyles();
      ui.syncCompactMode?.(false);
      currentView = "browser_app_prompt";
      const dropdown = document.getElementById("split-download-dropdown");
      const wrapper = document.getElementById("split-download-wrapper");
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
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        userDismissedPopover = true;
        ui.setOpen(false, false);
      });
      host.querySelector(".pwa-go-app")?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        window.location.assign(APP_PAGE_URL);
      });
      if (autoShow) {
        if (wrapper && dropdown) {
          ui.setOpen(true, false);
        } else if (host.id === "pwa-cache-status") {
          host.style.display = "block";
        }
      }
    }

    function renderRefreshConfirmation(autoShow) {
      ui.ensureStyles();
      ui.syncCompactMode?.(false);
      currentView = "refresh";
      const dropdown = document.getElementById("split-download-dropdown");
      const wrapper = document.getElementById("split-download-wrapper");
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
        e.preventDefault();
        e.stopPropagation();
        pendingRefreshReady = false;
        syncBadge();
        ui.setOpen(false, true, () => {
          userDismissedPopover = true;
        });
      });
      host.querySelector(".pwa-yes")?.addEventListener("click", (e) => {
        e.preventDefault();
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
      if (e.target && e.target.closest(".pwa-go-app")) {
        return;
      }
      if (currentView === "progress" || currentView === "complete" || isMonitoring) {
        return;
      }
      const wrapper = document.getElementById("split-download-wrapper");
      const btn = document.getElementById("split-download-toggle-btn");
      if (
        wrapper?.classList.contains("is-open") &&
        !wrapper.contains(e.target) &&
        (!btn || !btn.contains(e.target))
      ) {
        ui.setOpen(false, true, () => {
          userDismissedPopover = true;
        });
      }
    });

    async function finishMonitor(isUpdate, explicitTotal, wasSilentBackground) {
      if (checkInterval) {
        clearInterval(checkInterval);
        checkInterval = null;
      }
      if (!isMonitoring && !isBackgroundUpdating) return;
      isMonitoring = false;
      isBackgroundUpdating = false;
      await cacheMgr.computeProgressSnapshot(isUpdate);
      cacheMgr.persistCompletedCacheState();
      void explicitTotal;

      if (isUpdate) {
        pendingRefreshReady = true;
        syncBadge();
        renderRefreshConfirmation(!wasSilentBackground);
        return;
      }

      pendingRefreshReady = false;
      pendingUpdateReg = null;
      currentView = "complete";
      syncBadge();
      if (!wasSilentBackground && typeof ui.renderDownloadComplete === "function") {
        ui.renderDownloadComplete(true, () => {
          currentView = "prompt";
        });
        setTimeout(() => {
          if (currentView === "complete") {
            currentView = "prompt";
            ui.setOpen(false, false);
          }
        }, 4000);
      } else {
        currentView = "prompt";
        ui.setOpen(false, false);
      }
    }

    function startMonitor(isUpdate, showProgressBox, wasSilentBackground) {
      if (checkInterval) {
        clearInterval(checkInterval);
        checkInterval = null;
      }
      swInstalled = false;
      isMonitoring = true;
      currentView = "progress";
      currentProgressLabel = isUpdate ? "Downloading update..." : "Saving for offline use...";
      const initialTotal = Math.max(
        isUpdate
          ? cacheMgr.getState().deltaBytes || cacheMgr.getStableTotalBytes()
          : cacheMgr.getStableTotalBytes(),
        1024 * 1024
      );
      latestProgress = { doneBytes: 0, totalBytes: initialTotal, pct: 0 };

      if (showProgressBox && !wasSilentBackground) {
        ui.renderProgress(
          currentProgressLabel,
          cacheMgr.formatSize(0),
          cacheMgr.formatSize(initialTotal),
          0,
          handleCancelActiveDownload
        );
      }

      const tick = async () => {
        if (!isMonitoring) return;
        const snap = await cacheMgr.computeProgressSnapshot(isUpdate);
        if (!isMonitoring) return;
        const totalBytes = Math.max(snap.totalBytes || initialTotal, 1024 * 1024);
        const pct = swInstalled ? 100 : Math.min(95, Math.max(latestProgress.pct + 20, snap.pct || 0));
        const doneBytes = Math.max(snap.doneBytes || 0, Math.round((pct / 100) * totalBytes));
        latestProgress = { doneBytes, totalBytes, pct };
        if (showProgressBox && !wasSilentBackground) {
          ui.updateProgressValues(
            cacheMgr.formatSize(doneBytes),
            cacheMgr.formatSize(totalBytes),
            pct
          );
        }
        if (swInstalled && pct >= 100) {
          await finishMonitor(isUpdate, totalBytes, wasSilentBackground);
        }
      };

      tick();
      checkInterval = setInterval(tick, 350);
    }

    async function resolveRegistration() {
      if (activeRegistration) return activeRegistration;
      try {
        const existing = await navigator.serviceWorker.getRegistration();
        if (existing) {
          activeRegistration = existing;
          return existing;
        }
        const registered = await navigator.serviceWorker.register("sw.js", { scope: "./" });
        activeRegistration = registered;
        return registered;
      } catch (_) {
        return null;
      }
    }

    async function startInitialOfflineDownload(reg, showProgressBox) {
      if (typeof cacheMgr.beginDownloadSession === "function") {
        cacheMgr.beginDownloadSession();
      }
      await cacheMgr.refreshManifestMeta();
      const targetReg = reg || (await resolveRegistration());
      startMonitor(false, showProgressBox, false);
      await cacheMgr.warmAppCache(false);
      if (!isMonitoring) return;
      await new Promise((resolve) => setTimeout(resolve, 900));
      if (!isMonitoring) return;
      if (targetReg && targetReg.installing) {
        await new Promise((resolve) => {
          const inst = targetReg.installing;
          if (!inst || inst.state === "installed" || inst.state === "activated") {
            resolve();
            return;
          }
          const onStateChange = () => {
            if (inst.state === "installed" || inst.state === "activated") {
              inst.removeEventListener("statechange", onStateChange);
              resolve();
            }
          };
          inst.addEventListener("statechange", onStateChange);
          setTimeout(resolve, 1200);
        });
      }
      if (!isMonitoring) return;
      swInstalled = true;
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (!isMonitoring) return;
      await finishMonitor(false, cacheMgr.getStableTotalBytes(), false);
    }

    function bindDownloadButtonClick() {
      const btn = document.getElementById("split-download-toggle-btn");
      if (!btn || btn.dataset.rorabinaSwBound === "true") return;
      btn.dataset.rorabinaSwBound = "true";

      btn.addEventListener(
        "click",
        async (e) => {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();

          const dropdown = document.getElementById("split-download-dropdown");
          const wrapper = document.getElementById("split-download-wrapper");
          const currentlyOpen =
            ui.isOpen() ||
            (dropdown &&
              window.getComputedStyle(dropdown).display !== "none" &&
              dropdown.innerHTML.trim().length > 0);

          if (currentlyOpen && currentView !== "progress" && currentView !== "complete") {
            ui.setOpen(false, true, () => {
              userDismissedPopover = true;
            });
            return;
          }

          userDismissedPopover = false;

          if (!isAppShellContext()) {
            renderBrowserAppRedirectDialog(true);
            return;
          }

          if (isMonitoring) {
            ui.renderProgress(
              currentProgressLabel,
              cacheMgr.formatSize(latestProgress.doneBytes),
              cacheMgr.formatSize(latestProgress.totalBytes),
              latestProgress.pct,
              handleCancelActiveDownload
            );
            return;
          }

          if (pendingRefreshReady) {
            renderRefreshConfirmation(true);
            return;
          }

          await cacheMgr.refreshManifestMeta();
          renderInitialDownloadDialog(true);
          if (wrapper && dropdown) {
            ui.setOpen(true, false);
          }
        },
        true
      );
    }

    if (typeof cacheMgr.onChange === "function") {
      cacheMgr.onChange((ev) => {
        if (ev === "cancelled") {
          renderInitialDownloadDialog(false);
          syncBadge();
        }
      });
    }

    const observer = new MutationObserver(() => {
      bindDownloadButtonClick();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    bindDownloadButtonClick();

    window.addEventListener("load", async () => {
      bindDownloadButtonClick();
      clearReadyState();
      try {
        await cacheMgr.refreshManifestMeta();
        const reg = await navigator.serviceWorker.register("sw.js", { scope: "./" });
        activeRegistration = reg;
        syncBadge();
        void isSmallBackgroundUpdate;
      } catch (_) {}
    });
  })();
}