/**
 * Rorabina Service Worker Controller
 * Coordinates cache management, offline UI, and service worker lifecycle updates.
 */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    const OPT_IN_KEY = "pwa_offline_opt_in";
    const CACHED_VERSION_KEY = "pwa_cached_bundle_version";
    const CACHED_FILES_KEY = "pwa_cached_manifest_files";

    const cacheMgr = window.rorabinaCacheManager;
    const ui = window.rorabinaOfflineUi;
    if (!cacheMgr || !ui) return;

    let checkInterval = null;
    let isMonitoring = false;
    let swInstalled = false;
    let pendingUpdateReg = null;
    let userDismissedPopover = false;
    let pendingRefreshReady = false;
    let currentView = "prompt";
    let currentProgressLabel = "Saving for offline use...";
    let latestProgress = { doneBytes: 0, totalBytes: 0, pct: 0 };

    const allowAutoOpen = () => !userDismissedPopover;

    function hasAvailableUpdate() {
      if (cacheMgr.isInitialDownloadNeeded()) return false;
      if (pendingRefreshReady) return true;
      const state = cacheMgr.getState();
      const cachedVer = localStorage.getItem(CACHED_VERSION_KEY) || "";
      if (state.bundleVersion && cachedVer && cachedVer !== state.bundleVersion) return true;
      if (state.changedFilePaths.size > 0) return true;
      return false;
    }

    function syncBadge() {
      const show = cacheMgr.isInitialDownloadNeeded() || hasAvailableUpdate();
      document.getElementById("split-download-toggle-btn")?.classList.toggle("has-update", show);
    }

    document.addEventListener("click", (e) => {
      const wrapper = document.getElementById("split-download-wrapper");
      if (wrapper?.classList.contains("is-open") && !wrapper.contains(e.target)) {
        ui.setOpen(false, true, () => {
          userDismissedPopover = true;
        });
      }
    });

    async function finishMonitor(isUpdate, explicitTotal) {
      clearInterval(checkInterval);
      checkInterval = null;
      isMonitoring = false;

      await cacheMgr.computeProgressSnapshot(isUpdate);
      cacheMgr.persistCompletedCacheState();

      const completedBytes =
        typeof explicitTotal === "number" ? explicitTotal : cacheMgr.getState().deltaBytes;

      if (isUpdate) {
        pendingRefreshReady = true;
        currentView = "refresh";
        syncBadge();
        ui.renderUpdateComplete(true, allowAutoOpen(), () =>
          cacheMgr.activateWaitingWorkerAndReload(pendingUpdateReg)
        );
        return;
      }

      pendingRefreshReady = false;
      pendingUpdateReg = null;
      currentView = "ready";
      syncBadge();

      if (completedBytes < cacheMgr.MB_BYTES) {
        ui.renderReady(false, allowAutoOpen());
        return;
      }

      ui.renderReady(true, allowAutoOpen());
      setTimeout(() => ui.setOpen(false, false), 1800);
    }

    function startMonitor(isUpdate, showProgressBox) {
      swInstalled = false;
      isMonitoring = true;
      currentView = "progress";
      currentProgressLabel = isUpdate ? "Downloading update..." : "Saving for offline use...";
      const initialTotal = isUpdate ? cacheMgr.getState().deltaBytes : cacheMgr.getStableTotalBytes();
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
            await finishMonitor(isUpdate, snap.totalBytes);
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
      cacheMgr.resetMeasuredSizes();
      await cacheMgr.refreshManifestMeta();
      const targetBytes = isUpdate ? cacheMgr.getState().deltaBytes : cacheMgr.getStableTotalBytes();
      const runInBackground = Boolean(silentBackground) || (isUpdate && cacheMgr.isKbOnlyUpdate(targetBytes));

      startMonitor(isUpdate, !runInBackground);

      const reg = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      pendingUpdateReg = reg;

      const onInstalled = async () => {
        swInstalled = true;
        if (!cacheMgr.getState().isWarmingApp) await finishMonitor(isUpdate, targetBytes);
      };

      if (reg.installing) {
        reg.installing.addEventListener("statechange", (e) => {
          if (e.target.state === "installed") onInstalled();
        });
      } else if (reg.active) {
        onInstalled();
      }

      await cacheMgr.warmAppCache(isUpdate);
      if (swInstalled && !cacheMgr.getState().isWarmingApp) await finishMonitor(isUpdate, targetBytes);
    }

    function showChoice(isUpdate, autoShow) {
      currentView = isUpdate ? "update" : "prompt";
      syncBadge();
      const total = isUpdate ? cacheMgr.getState().deltaBytes : cacheMgr.getStableTotalBytes();
      ui.renderChoice(
        isUpdate,
        total,
        autoShow,
        allowAutoOpen(),
        async () => {
          if (pendingUpdateReg?.waiting) pendingUpdateReg.waiting.postMessage({ type: "SKIP_WAITING" });
          await startDownloadFlow(isUpdate, false);
        },
        syncBadge
      );
    }

    window.rorabinaOfflineDialog = {
      onOpen: async () => {
        userDismissedPopover = false;
        await cacheMgr.refreshManifestMeta();
        syncBadge();

        if (pendingRefreshReady || currentView === "refresh") {
          ui.renderUpdateComplete(true, true, () =>
            cacheMgr.activateWaitingWorkerAndReload(pendingUpdateReg)
          );
          return;
        }
        if (currentView === "progress" && isMonitoring) {
          const total =
            latestProgress.totalBytes ||
            cacheMgr.getState().deltaBytes ||
            cacheMgr.getStableTotalBytes();
          if (cacheMgr.isKbOnlyUpdate(total)) {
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
          await startDownloadFlow(true, cacheMgr.isKbOnlyUpdate(cacheMgr.getState().deltaBytes));
          return;
        }
        ui.renderReady(true, true);
      },
      bindHost: () => {
        ui.ensureStyles();
        syncBadge();
        if (pendingRefreshReady || currentView === "refresh") {
          ui.renderUpdateComplete(false, allowAutoOpen(), () =>
            cacheMgr.activateWaitingWorkerAndReload(pendingUpdateReg)
          );
        } else if (
          currentView === "progress" &&
          isMonitoring &&
          !cacheMgr.isKbOnlyUpdate(cacheMgr.getState().deltaBytes)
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
        } else if (
          currentView === "ready" ||
          (!cacheMgr.isInitialDownloadNeeded() && !hasAvailableUpdate())
        ) {
          ui.renderReady(false, allowAutoOpen());
        } else {
          showChoice(currentView === "update", false);
        }
      }
    };

    await cacheMgr.refreshManifestMeta();
    const existingReg = await navigator.serviceWorker.getRegistration();
    pendingUpdateReg = existingReg || null;
    const state = cacheMgr.getState();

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
        if (cacheMgr.isKbOnlyUpdate(state.deltaBytes)) await startDownloadFlow(true, true);
        else showChoice(true, false);
      } else {
        currentView = "ready";
        ui.renderReady(false, allowAutoOpen());
      }

      if (existingReg && navigator.onLine) {
        existingReg.addEventListener("updatefound", async () => {
          pendingUpdateReg = existingReg;
          await cacheMgr.refreshManifestMeta();
          syncBadge();
          if (hasAvailableUpdate() && cacheMgr.isKbOnlyUpdate(cacheMgr.getState().deltaBytes)) {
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
