/**
 * Rorabina PWA Cache Manager
 * Handles manifest metadata, diffing, cache measurement, app cache warming, and hard reload.
 */
(function initPwaCacheManager() {
  const FULLY_CACHED_KEY = "pwa_fully_cached";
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
  let isReloadingForUpdate = false;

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
      const res = await fetch("/precache-manifest.json", { cache: "no-store" });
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
    const sumManifest = Object.values(manifestFiles).reduce(
      (a, b) => a + (Number(b) || 0),
      0
    );
    return sumManifest > 0 ? sumManifest : 0;
  };

  const isInitialDownloadNeeded = () =>
    localStorage.getItem(FULLY_CACHED_KEY) !== "true";

  const isKbOnlyUpdate = (bytes) => {
    const size = typeof bytes === "number" ? bytes : deltaBytes;
    return size > 0 && size < MB_BYTES;
  };

  function resetMeasuredSizes() {
    measuredSizes = {};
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
      .filter(
        (p) =>
          p.startsWith("/app/") &&
          (!onlyChanged || !changedFilePaths.size || changedFilePaths.has(p))
      )
      .map((relPath) => ({ relPath, size: Number(manifestFiles[relPath]) || 0 }));

  async function warmAppCache(onlyChanged) {
    if (!navigator.onLine || !("caches" in window) || isWarmingApp) return;
    isWarmingApp = true;
    try {
      const targets = getManifestAppTargets(onlyChanged);
      if (!targets.length) return;
      const cache = await caches.open(APP_CACHE_NAME);
      await Promise.all(
        targets.map(async ({ relPath, size }) => {
          const fullUrl = `${window.location.origin}${relPath}`;
          try {
            const r = await fetch(fullUrl, { cache: "reload" });
            if (r.ok) {
              const buf = await r.clone().arrayBuffer();
              const realBytes = buf.byteLength || size;
              if (realBytes > 0) measuredSizes[relPath] = realBytes;
              await cache.put(fullUrl, r);
            }
          } catch (_) {}
        })
      );
    } catch (_) {} finally {
      isWarmingApp = false;
    }
  }

  async function computeProgressSnapshot(isUpdate) {
    const keys = "caches" in window ? await caches.keys() : [];
    const precacheKey = keys.find((k) => k.includes("workbox-precache"));
    const filterSet = isUpdate && changedFilePaths.size > 0 ? changedFilePaths : null;
    const precacheStats = precacheKey
      ? await measureCacheBytes(precacheKey, filterSet)
      : { bytes: 0, count: 0 };
    const appStats = keys.includes(APP_CACHE_NAME)
      ? await measureCacheBytes(APP_CACHE_NAME, filterSet)
      : { bytes: 0, count: 0 };
    const doneBytes = precacheStats.bytes + appStats.bytes;
    const doneCount = precacheStats.count + appStats.count;
    const totalBytes = isUpdate ? deltaBytes : getStableTotalBytes();
    const targetCount = isUpdate && changedFilePaths.size > 0 ? changedFilePaths.size : totalCount;
    const knownCount = Math.max(targetCount, doneCount);
    let pct = 0;
    if (totalBytes > 0) pct = Math.min(Math.round((doneBytes / totalBytes) * 100), 99);
    else if (knownCount > 0) pct = Math.min(Math.round((doneCount / knownCount) * 100), 99);
    return { doneBytes, totalBytes, pct };
  }

  async function activateWaitingWorkerAndReload(pendingReg) {
    if (isReloadingForUpdate) return;
    isReloadingForUpdate = true;
    persistCompletedCacheState();

    let triggeredReload = false;
    const doHardReload = async () => {
      if (triggeredReload) return;
      triggeredReload = true;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("_hard_refresh", String(Date.now()));
        await fetch(url.toString(), { cache: "reload" }).catch(() => {});
        window.location.replace(url.toString());
      } catch (_) {
        window.location.reload();
      }
    };

    try {
      const reg = pendingReg || (await navigator.serviceWorker.getRegistration());
      const waiting = reg?.waiting;
      if (waiting) {
        navigator.serviceWorker.addEventListener("controllerchange", doHardReload, {
          once: true
        });
        waiting.postMessage({ type: "SKIP_WAITING" });
        setTimeout(doHardReload, 400);
        return;
      }
    } catch (_) {}

    await doHardReload();
  }

  window.rorabinaCacheManager = {
    MB_BYTES,
    formatSize,
    refreshManifestMeta,
    getStableTotalBytes,
    isInitialDownloadNeeded,
    isKbOnlyUpdate,
    resetMeasuredSizes,
    persistCompletedCacheState,
    warmAppCache,
    computeProgressSnapshot,
    activateWaitingWorkerAndReload,
    getState: () => ({
      bundleVersion,
      manifestFiles,
      changedFilePaths,
      deltaBytes,
      isWarmingApp
    })
  };
})();