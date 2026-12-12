/**
 * Rorabina PWA Cache Manager
 * Handles manifest metadata, diffing, cache measurement, app cache warming, cancellation, deletion, and hard reload.
 */
(function initPwaCacheManager() {
  const FULLY_CACHED_KEY = "pwa_fully_cached";
  const OPT_IN_KEY = "pwa_offline_opt_in";
  const CACHED_VERSION_KEY = "pwa_cached_bundle_version";
  const CACHED_FILES_KEY = "pwa_cached_manifest_files";
  const APP_CACHE_NAME = "rorabina-web-utilities-app";
  const MB_BYTES = 1024 * 1024;

  window.__PWA_BUNDLE_BYTES__ = window.__PWA_BUNDLE_BYTES__ || 0;

  let manifestFiles = {};
  let previousManifestFiles = {};
  let changedFilePaths = new Set();
  let deltaBytes = 0;
  let measuredSizes = {};
  let manifestTotalBytes = Number(window.__PWA_BUNDLE_BYTES__) || 0;
  let bundleVersion = "";
  let totalCount = 0;
  let isWarmingApp = false;
  let warmedBytes = 0;
  let isReloadingForUpdate = false;
  let activeAbortController = null;
  const listeners = new Set();

  const normalizePath = (p) => {
    if (!p || p === "/") return "/index.html";
    try {
      const pathname = p.startsWith("http") ? new URL(p).pathname : p;
      return pathname.startsWith("/") ? pathname : "/" + pathname;
    } catch (_) {
      return p.startsWith("/") ? p : "/" + p;
    }
  };

  const formatSize = (b) => {
    if (!b || b <= 0) return "0.00 MB";
    const mb = b / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
  };

  function emitChange(eventName, detail = {}) {
    listeners.forEach((fn) => {
      try {
        fn(eventName, detail);
      } catch (_) {}
    });
  }

  function postMessageToServiceWorker(message) {
    if (!("serviceWorker" in navigator)) return;
    try {
      const targets = [
        navigator.serviceWorker.controller,
        navigator.serviceWorker.ready
      ];
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage(message);
      }
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => {
          [reg.active, reg.waiting, reg.installing].forEach((sw) => {
            if (sw && typeof sw.postMessage === "function") {
              try {
                sw.postMessage(message);
              } catch (_) {}
            }
          });
        });
      }).catch(() => {});
      void targets;
    } catch (_) {}
  }

  function loadSavedManifestFiles() {
    try {
      const raw = localStorage.getItem(CACHED_FILES_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function computeManifestDiff(currentFiles, prevFiles) {
    const diffPaths = new Set();
    let diffBytes = 0;
    const prevKeys = Object.keys(prevFiles || {});
    if (!prevKeys.length) {
      return { diffPaths, diffBytes: 0, hasPrevSnapshot: false };
    }
    for (const [path, newSizeNum] of Object.entries(currentFiles)) {
      const newSize = Number(newSizeNum) || 0;
      const hadPrev = Object.prototype.hasOwnProperty.call(prevFiles, path);
      const oldSize = hadPrev ? Number(prevFiles[path]) || 0 : 0;
      if (!hadPrev || oldSize !== newSize) {
        diffPaths.add(path);
        diffBytes += newSize;
      }
    }
    for (const oldPath of prevKeys) {
      if (!Object.prototype.hasOwnProperty.call(currentFiles, oldPath)) {
        diffPaths.add(oldPath);
      }
    }
    return { diffPaths, diffBytes, hasPrevSnapshot: true };
  }

  async function refreshManifestMeta() {
    try {
      const cacheBust = `v=${Date.now()}`;
      const res = await fetch(`/precache-manifest.json?${cacheBust}`, {
        cache: "no-store",
        signal: activeAbortController ? activeAbortController.signal : undefined
      });
      if (!res.ok) return;
      const data = await res.json();
      bundleVersion = String(data?.version || data?.generatedAt || data?.totalBytes || "");
      if (data?.files && typeof data.files === "object") {
        manifestFiles = {};
        for (const [k, v] of Object.entries(data.files)) {
          manifestFiles[normalizePath(k)] = Number(v) || 0;
        }
        totalCount = Object.keys(manifestFiles).length;
        const sum = Object.values(manifestFiles).reduce((a, b) => a + b, 0);
        manifestTotalBytes = Math.max(Number(data?.totalBytes) || 0, sum, 0);
        previousManifestFiles = loadSavedManifestFiles();
        const diff = computeManifestDiff(manifestFiles, previousManifestFiles);
        changedFilePaths = diff.diffPaths;
        deltaBytes = diff.diffBytes;
      }
    } catch (_) {}
  }

  const getStableTotalBytes = () => {
    if (manifestTotalBytes > 0) return manifestTotalBytes;
    const sumManifest = Object.values(manifestFiles).reduce((a, b) => a + (Number(b) || 0), 0);
    return sumManifest > 0 ? sumManifest : 0;
  };

  const isInitialDownloadNeeded = () => localStorage.getItem(FULLY_CACHED_KEY) !== "true";

  const isKbOnlyUpdate = (bytes) => {
    const size = typeof bytes === "number" ? bytes : deltaBytes;
    return size > 0 && size < MB_BYTES;
  };

  function resetMeasuredSizes() {
    measuredSizes = {};
    warmedBytes = 0;
  }

  function persistCompletedCacheState() {
    localStorage.setItem(FULLY_CACHED_KEY, "true");
    if (bundleVersion) localStorage.setItem(CACHED_VERSION_KEY, bundleVersion);
    if (Object.keys(manifestFiles).length) {
      localStorage.setItem(CACHED_FILES_KEY, JSON.stringify(manifestFiles));
    }
    changedFilePaths = new Set();
    deltaBytes = 0;
  }

  function clearStoredOfflineFlags() {
    try {
      localStorage.removeItem(FULLY_CACHED_KEY);
      localStorage.removeItem(OPT_IN_KEY);
      localStorage.removeItem(CACHED_VERSION_KEY);
      localStorage.removeItem(CACHED_FILES_KEY);
    } catch (_) {}
    resetMeasuredSizes();
    changedFilePaths = new Set();
    deltaBytes = 0;
  }

  async function deleteAllCacheStorageEntries() {
    postMessageToServiceWorker({ type: "CLEAR_OFFLINE_CACHE" });
    if (!("caches" in window)) return;
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    } catch (_) {}
  }

  async function deleteOfflineFiles() {
    await deleteAllCacheStorageEntries();
    clearStoredOfflineFlags();
    emitChange("deleted");
  }

  function beginDownloadSession() {
    if (activeAbortController) {
      try {
        activeAbortController.abort();
      } catch (_) {}
    }
    activeAbortController = new AbortController();
    warmedBytes = 0;
    postMessageToServiceWorker({ type: "START_OFFLINE_DOWNLOAD" });
    return activeAbortController.signal;
  }

  async function cancelOfflineDownload() {
    if (activeAbortController) {
      try {
        activeAbortController.abort();
      } catch (_) {}
      activeAbortController = null;
    }
    isWarmingApp = false;
    await deleteAllCacheStorageEntries();
    clearStoredOfflineFlags();
    emitChange("cancelled");
  }

  async function measureCacheBytes(cacheName, filterPathsSet) {
    let bytes = 0;
    let count = 0;
    if (!("caches" in window)) return { bytes, count };
    try {
      const cache = await caches.open(cacheName);
      const reqs = await cache.keys();
      for (const req of reqs) {
        const norm = normalizePath(req.url);
        if (filterPathsSet && filterPathsSet.size > 0 && !filterPathsSet.has(norm)) continue;
        count += 1;
        if (measuredSizes[norm]) {
          bytes += measuredSizes[norm];
          continue;
        }
        let itemSize = Number(manifestFiles[norm]) || 0;
        if (!itemSize) {
          const resp = await cache.match(req);
          if (resp) {
            const headerLen = Number(resp.headers.get("content-length")) || 0;
            if (headerLen > 0) {
              itemSize = headerLen;
            } else {
              try {
                const blob = await resp.clone().blob();
                itemSize = blob.size || 0;
              } catch (_) {}
            }
          }
        }
        if (itemSize > 0) measuredSizes[norm] = itemSize;
        bytes += itemSize;
      }
    } catch (_) {}
    return { bytes, count };
  }

  const getManifestAppTargets = (onlyChanged) =>
    Object.keys(manifestFiles)
      .filter((p) => p.startsWith("/app/") && (!onlyChanged || !changedFilePaths.size || changedFilePaths.has(p)))
      .map((relPath) => ({ relPath, size: Number(manifestFiles[relPath]) || 0 }));

  async function warmAppCache(onlyChanged) {
    if (!navigator.onLine || !("caches" in window) || isWarmingApp) return;
    isWarmingApp = true;
    warmedBytes = 0;
    const signal = activeAbortController ? activeAbortController.signal : null;
    try {
      const targets = getManifestAppTargets(onlyChanged);
      if (!targets.length) return;
      const cache = await caches.open(APP_CACHE_NAME);
      for (const { relPath, size } of targets) {
        if (signal?.aborted) return;
        const cleanUrl = `${window.location.origin}${relPath}`;
        const bustUrl = `${cleanUrl}${cleanUrl.includes("?") ? "&" : "?"}_cb=${Date.now()}`;
        try {
          const r = await fetch(bustUrl, { cache: "no-store", signal });
          if (signal?.aborted) return;
          if (r && r.ok) {
            const buf = await r.arrayBuffer();
            if (signal?.aborted) return;
            const actualBytes = buf.byteLength || size || 0;
            const freshResp = new Response(buf, {
              status: r.status,
              statusText: r.statusText,
              headers: r.headers
            });
            await cache.put(cleanUrl, freshResp);
            measuredSizes[relPath] = actualBytes;
            warmedBytes += actualBytes;
          }
        } catch (_) {}
      }
    } finally {
      isWarmingApp = false;
    }
  }

  async function computeProgressSnapshot(isUpdate) {
    let cacheBytes = 0;
    if ("caches" in window) {
      const keys = await caches.keys();
      const relevantKeys = keys.filter(
        (k) => !k.includes("workbox-precache") || k.includes(APP_CACHE_NAME) || k.includes("rorabina")
      );
      const targetCaches = relevantKeys.length ? relevantKeys : keys;
      const filterSet = isUpdate && changedFilePaths.size > 0 ? changedFilePaths : null;

      for (const key of targetCaches) {
        const m = await measureCacheBytes(key, filterSet);
        cacheBytes += m.bytes;
      }
    }

    const doneBytes = Math.max(cacheBytes, warmedBytes);
    const totalBytes = Math.max(getStableTotalBytes(), doneBytes, 1);
    const pct = Math.max(0, Math.min(100, Math.round((doneBytes / totalBytes) * 100)));
    return { doneBytes, totalBytes, pct };
  }

  function activateWaitingWorkerAndReload(reg) {
    if (isReloadingForUpdate) return;
    isReloadingForUpdate = true;
    const waiting = reg?.waiting;
    if (waiting) {
      try {
        waiting.postMessage({ type: "SKIP_WAITING" });
      } catch (_) {}
    }
    setTimeout(() => {
      window.location.reload();
    }, 150);
  }

  window.rorabinaCacheManager = {
    MB_BYTES,
    formatSize,
    normalizePath,
    refreshManifestMeta,
    getStableTotalBytes,
    isInitialDownloadNeeded,
    isKbOnlyUpdate,
    resetMeasuredSizes,
    persistCompletedCacheState,
    deleteOfflineFiles,
    beginDownloadSession,
    cancelOfflineDownload,
    warmAppCache,
    computeProgressSnapshot,
    activateWaitingWorkerAndReload,
    onChange(fn) {
      if (typeof fn === "function") listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getState() {
      return {
        bundleVersion,
        totalCount,
        manifestTotalBytes,
        deltaBytes,
        changedFilePaths,
        isWarmingApp
      };
    }
  };
})();