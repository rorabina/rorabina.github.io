/**
 * Rorabina Service Worker Controller
 * Coordinates cache management, offline UI, and service worker lifecycle updates.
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
      if (!isAppShellContext()) {
        document.getElementById("split-download-toggle-btn")?.classList.remove("has-update");
        return;
      }
      if (isBackgroundUpdating) {
        document.getElementById("split-download-toggle-btn")?.classList.remove("has-update");
        return;
      }
      const show = cacheMgr.isInitialDownloadNeeded() || hasAvailableUpdate();
      document.getElementById("split-download-toggle-btn")?.classList.toggle("has-update", show);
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
        #split-download-dropdown .pwa-popover-box,
        #pwa-cache-status .pwa-popover-box,
        #split-download-dropdown .pwa-desc,
        #pwa-cache-status .pwa-desc {
          font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 1rem)) !important;
          line-height: 1.45 !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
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
          `<div class="pwa-desc"><span>Downloading for offline use is available on the <strong>ʳᵒrabina</strong>&#8482; app.</span></div>` +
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

      if (completedBytes < cacheMgr.MB_BYTES) {
        ui.renderReady(false, allowAutoOpen());
        return;
      }

      ui.renderReady(true, allowAutoOpen());
      setTimeout(() => ui.setOpen(false, false), 1800);
    }

    function startMonitor(isUpdate, showProgressBox, wasSilentBackground) {
      swInstalled = false;
      isMonitoring = true;
      currentView = "progress";
      currentProgressLabel = isUpdate ? "Downloading update..." : "Saving for offline use...";
      const initialTotal = isUpdate
        ? cacheMgr.getState().deltaBytes
        : cacheMgr.getStableTotalBytes();
      latestProgress = { doneBytes: 0, totalBytes: initialTotal, pct: 0 };

      if (showProgressBox && allowAutoOpen()) {
        ui.renderProgress(currentProgressLabel, 0, initialTotal, 0, true, allowAutoOpen());
      }

      clearInterval(checkInterval);
      const tick = async () => {
        try {
          const snap = await cacheMgr.computeProgressSnapshot(isUpdate);
          latestProgress = snap;
          if (swInstalled && !cacheMgr.getState().isWarmingApp) {
            await finishMonitor(isUpdate, snap.totalBytes, wasSilentBackground);
            return;
          }
          if (showProgressBox) {
            ui.renderProgress(
              currentProgressLabel,
              snap.doneBytes,
              snap.totalBytes,
              snap.pct,
              false,
              allowAutoOpen()
            );
          }
        } catch (_) {}
      };

      tick();
      checkInterval = setInterval(tick, 400);
    }

    async function startDownloadFlow(isUpdate, silentBackground) {
      if (!isAppShellContext()) {
        renderBrowserAppRedirectDialog(true);
        return;
      }

      cacheMgr.resetMeasuredSizes();
      await cacheMgr.refreshManifestMeta();
      const targetBytes = isUpdate
        ? cacheMgr.getState().deltaBytes
        : cacheMgr.getStableTotalBytes();
      const runInBackground =
        Boolean(silentBackground) || (isUpdate && isSmallBackgroundUpdate(targetBytes));

      isBackgroundUpdating = Boolean(isUpdate && runInBackground);
      syncBadge();
      startMonitor(isUpdate, !runInBackground, runInBackground);

      const reg = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      pendingUpdateReg = reg;

      const onInstalled = async () => {
        swInstalled = true;
        if (!cacheMgr.getState().isWarmingApp) {
          await finishMonitor(isUpdate, targetBytes, runInBackground);
        }
      };

      if (reg.installing) {
        reg.installing.addEventListener("statechange", (e) => {
          if (e.target.state === "installed") onInstalled();
        });
      } else if (reg.active) {
        onInstalled();
      }

      await cacheMgr.warmAppCache(isUpdate);
      if (swInstalled && !cacheMgr.getState().isWarmingApp) {
        await finishMonitor(isUpdate, targetBytes, runInBackground);
      }
    }

    function showChoice(isUpdate, autoShow) {
      if (!isAppShellContext()) {
        renderBrowserAppRedirectDialog(autoShow);
        return;
      }

      currentView = isUpdate ? "update" : "prompt";
      syncBadge();
      const total = isUpdate ? cacheMgr.getState().deltaBytes : cacheMgr.getStableTotalBytes();
      ui.renderChoice(
        isUpdate,
        total,
        autoShow,
        allowAutoOpen(),
        async () => {
          if (pendingUpdateReg?.waiting) {
            pendingUpdateReg.waiting.postMessage({ type: "SKIP_WAITING" });
          }
          await startDownloadFlow(isUpdate, false);
        },
        syncBadge
      );
    }

    window.rorabinaOfflineDialog = {
      onOpen: async () => {
        userDismissedPopover = false;
        applyReadyFontStyle();

        if (!isAppShellContext()) {
          renderBrowserAppRedirectDialog(true);
          return;
        }

        await cacheMgr.refreshManifestMeta();
        syncBadge();

        if (pendingRefreshReady || currentView === "refresh") {
          renderRefreshConfirmation(true);
          return;
        }

        if (isBackgroundUpdating) {
          ui.renderProgress(
            "Updating in background...",
            latestProgress.doneBytes,
            latestProgress.totalBytes,
            latestProgress.pct,
            true,
            true
          );
          return;
        }

        if (currentView === "progress" && isMonitoring) {
          const total =
            latestProgress.totalBytes ||
            cacheMgr.getState().deltaBytes ||
            cacheMgr.getStableTotalBytes();
          if (isSmallBackgroundUpdate(total)) {
            ui.renderReady(true, true);
            return;
          }
          ui.renderProgress(
            currentProgressLabel,
            latestProgress.doneBytes,
            total,
            latestProgress.pct,
            true,
            true
          );
          return;
        }

        if (cacheMgr.isInitialDownloadNeeded()) {
          showChoice(false, true);
          return;
        }

        if (hasAvailableUpdate()) {
          const delta = cacheMgr.getState().deltaBytes;
          await startDownloadFlow(true, isSmallBackgroundUpdate(delta));
          return;
        }

        ui.renderReady(true, true);
      },

      bindHost: () => {
        applyReadyFontStyle();
        ui.ensureStyles();
        syncBadge();

        if (!isAppShellContext()) {
          const wrapper = document.getElementById("split-download-wrapper");
          if (wrapper?.classList.contains("is-open")) {
            renderBrowserAppRedirectDialog(false);
          }
          return;
        }

        if (pendingRefreshReady || currentView === "refresh") {
          renderRefreshConfirmation(false);
        } else if (
          currentView === "progress" &&
          isMonitoring &&
          !isSmallBackgroundUpdate(cacheMgr.getState().deltaBytes)
        ) {
          const total =
            latestProgress.totalBytes ||
            cacheMgr.getState().deltaBytes ||
            cacheMgr.getStableTotalBytes();
          ui.renderProgress(
            currentProgressLabel,
            latestProgress.doneBytes,
            total,
            latestProgress.pct,
            false,
            allowAutoOpen()
          );
        } else if (currentView === "ready" || (!cacheMgr.isInitialDownloadNeeded() && !hasAvailableUpdate())) {
          ui.renderReady(false, allowAutoOpen());
        } else {
          showChoice(currentView === "update", false);
        }
      }
    };

    applyReadyFontStyle();
    await cacheMgr.refreshManifestMeta();
    const existingReg = await navigator.serviceWorker.getRegistration();
    pendingUpdateReg = existingReg || null;
    const state = cacheMgr.getState();

    if (!isAppShellContext()) {
      syncBadge();
      return;
    }

    if (!cacheMgr.isInitialDownloadNeeded()) {
      if (state.bundleVersion && !localStorage.getItem(CACHED_VERSION_KEY)) {
        localStorage.setItem(CACHED_VERSION_KEY, state.bundleVersion);
      }
      if (Object.keys(state.manifestFiles).length && !localStorage.getItem(CACHED_FILES_KEY)) {
        localStorage.setItem(CACHED_FILES_KEY, JSON.stringify(state.manifestFiles));
      }

      if (hasAvailableUpdate()) {
        pendingRefreshReady = false;
        syncBadge();
        if (isSmallBackgroundUpdate(state.deltaBytes)) {
          await startDownloadFlow(true, true);
        } else {
          showChoice(true, false);
        }
      } else {
        currentView = "ready";
        ui.renderReady(false, allowAutoOpen());
      }

      if (existingReg && navigator.onLine) {
        existingReg.addEventListener("updatefound", async () => {
          pendingUpdateReg = existingReg;
          await cacheMgr.refreshManifestMeta();
          syncBadge();
          if (hasAvailableUpdate() && isSmallBackgroundUpdate(cacheMgr.getState().deltaBytes)) {
            await startDownloadFlow(true, true);
          }
        });
        existingReg.update().catch(() => {});
      }
    } else if (localStorage.getItem(OPT_IN_KEY) === "yes") {
      await startDownloadFlow(false, false);
    } else {
      if (existingReg) await existingReg.unregister();
      showChoice(false, false);
    }
  });
}