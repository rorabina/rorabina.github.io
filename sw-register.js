window.__PWA_BUNDLE_BYTES__ = 0;
// 1. Preserve & Restore Last Visited Page in PWA Standalone Mode
(function managePwaState() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if (!isStandalone) return;
  const isIndex = (p) => !p || p === '/' || p.endsWith('/index.html') || p.endsWith('index.html');
  const savePage = () => {
    const p = window.location.pathname;
    if (isIndex(p)) localStorage.removeItem('pwa_last_page');
    else if (p) localStorage.setItem('pwa_last_page', p);
  };
  const restorePage = () => {
    const cur = window.location.pathname;
    const last = localStorage.getItem('pwa_last_page');
    if (isIndex(cur) && last && !isIndex(last)) window.location.replace(last);
  };
  savePage();
  restorePage();
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href="/"], a[href$="index.html"], .navbar-brand, a.nav-link[href*="index"]').forEach((el) => {
      el.addEventListener('click', () => localStorage.removeItem('pwa_last_page'));
    });
  });
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? restorePage() : savePage()));
  window.addEventListener('pageshow', restorePage);
})();

// 2. Service Worker Opt-In, KB Background vs MB Progress Flow, & Refresh Prompt
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    const OPT_IN_KEY = 'pwa_offline_opt_in';
    const FULLY_CACHED_KEY = 'pwa_fully_cached';
    const CACHED_VERSION_KEY = 'pwa_cached_bundle_version';
    const CACHED_FILES_KEY = 'pwa_cached_manifest_files';
    const APP_CACHE_NAME = 'rorabina-web-utilities-app';
    const MB_BYTES = 1024 * 1024; // >= 1 MB shows live progress bar; < 1 MB (KBs) downloads in background

    let checkInterval = null;
    let manifestFiles = {};
    let previousManifestFiles = {};
    let changedFilePaths = new Set();
    let deltaBytes = 0;
    let measuredSizes = {};
    let manifestTotalBytes = Number(window.__PWA_BUNDLE_BYTES__) || 0;
    let bundleVersion = '';
    let totalCount = 0;
    let isWarmingApp = false;
    let swInstalled = false;
    let pendingUpdateReg = null;
    let isReloadingForUpdate = false;
    let userDismissedPopover = false;
    let pendingRefreshReady = false;
    let currentView = 'prompt'; // 'prompt' | 'update' | 'ready' | 'progress' | 'refresh'

    const normalizePath = (p) => {
      if (!p || p === '/') return '/index.html';
      try {
        const pathname = p.startsWith('http') ? new URL(p).pathname : p;
        return pathname.startsWith('/') ? pathname : '/' + pathname;
      } catch (_) {
        return p.startsWith('/') ? p : '/' + p;
      }
    };

    const formatSize = (b) => {
      if (!b || b <= 0) return '0.00 MB';
      const mb = b / (1024 * 1024);
      return mb >= 1 ? `${mb.toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
    };

    function loadSavedManifestFiles() {
      try {
        const raw = localStorage.getItem(CACHED_FILES_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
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
        const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        bundleVersion = String(data?.version || data?.generatedAt || data?.totalBytes || '');
        if (data?.files && typeof data.files === 'object') {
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

    function getStableTotalBytes() {
      if (manifestTotalBytes > 0) return manifestTotalBytes;
      const sumManifest = Object.values(manifestFiles).reduce((a, b) => a + (Number(b) || 0), 0);
      return sumManifest > 0 ? sumManifest : 0;
    }

    function isInitialDownloadNeeded() {
      return localStorage.getItem(FULLY_CACHED_KEY) !== 'true';
    }

    function hasAvailableUpdate() {
      if (isInitialDownloadNeeded()) return false;
      if (pendingRefreshReady) return true;
      const cachedVer = localStorage.getItem(CACHED_VERSION_KEY) || '';
      const hasVersionMismatch = Boolean(bundleVersion && cachedVer && cachedVer !== bundleVersion);
      if (hasVersionMismatch) return true;
      if (changedFilePaths.size > 0) return true;
      return false;
    }

    function isKbOnlyUpdate(bytes) {
      const size = typeof bytes === 'number' ? bytes : deltaBytes;
      return size > 0 && size < MB_BYTES;
    }

    function shouldShowBadge() {
      return isInitialDownloadNeeded() || hasAvailableUpdate();
    }

    function syncUpdateBadge() {
      const btn = document.getElementById('split-download-toggle-btn');
      if (!btn) return;
      btn.classList.toggle('has-update', shouldShowBadge());
    }

    function syncDropdownCompactMode(isReadyOnly) {
      const dropdown = document.getElementById('split-download-dropdown');
      if (!dropdown) return;
      dropdown.classList.toggle('is-ready-compact', Boolean(isReadyOnly));
    }

    function positionDropdown() {
      const topBar = document.getElementById('split-top-nav-bar');
      const wrapper = document.getElementById('split-download-wrapper');
      const dropdown = document.getElementById('split-download-dropdown');
      if (!topBar || !wrapper || !dropdown) return;
      const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || '1') || 1;
      const topRect = topBar.getBoundingClientRect();
      const wrapRect = wrapper.getBoundingClientRect();
      const offsetPx = Math.round((topRect.bottom - wrapRect.top) / zoom) + 10;
      if (offsetPx > 0) {
        dropdown.style.setProperty('top', `${offsetPx}px`, 'important');
      }
    }

    function getHostContainer() {
      const dropdown = document.getElementById('split-download-dropdown');
      const wrapper = document.getElementById('split-download-wrapper');
      if (dropdown && wrapper) {
        const cs = window.getComputedStyle(dropdown);
        if (cs.fontFamily) dropdown.style.setProperty('font-family', cs.fontFamily, 'important');
        if (cs.color) dropdown.style.setProperty('color', cs.color, 'important');
        return dropdown;
      }
      let fallback = document.getElementById('pwa-cache-status');
      if (!fallback) {
        fallback = document.createElement('div');
        fallback.id = 'pwa-cache-status';
        fallback.style.cssText = 'position:fixed;top:88px;right:24px;z-index:1060;';
        document.body.appendChild(fallback);
      }
      return fallback;
    }

    function isDropdownCurrentlyOpen() {
      const wrapper = document.getElementById('split-download-wrapper');
      return Boolean(wrapper?.classList.contains('is-open'));
    }

    function setDropdownOpen(open, byUserAction) {
      const wrapper = document.getElementById('split-download-wrapper');
      const btn = document.getElementById('split-download-toggle-btn');
      const wasOpen = isDropdownCurrentlyOpen();
      if (wrapper) wrapper.classList.toggle('is-open', Boolean(open));
      if (btn) btn.setAttribute('aria-expanded', String(Boolean(open)));
      if (open) {
        userDismissedPopover = false;
        positionDropdown();
      } else if (wasOpen && byUserAction) {
        userDismissedPopover = true;
      }
    }

    document.addEventListener('click', (e) => {
      const wrapper = document.getElementById('split-download-wrapper');
      if (!wrapper || !wrapper.classList.contains('is-open')) return;
      if (!wrapper.contains(e.target)) {
        setDropdownOpen(false, true);
      }
    });

    function ensureStyles() {
      if (document.getElementById('pwa-cache-styles')) return;
      const s = document.createElement('style');
      s.id = 'pwa-cache-styles';
      s.textContent = `
        .pwa-popover-box{display:flex;flex-direction:column;gap:8px;width:100%;box-sizing:border-box;font:inherit;color:inherit;white-space:nowrap}
        .pwa-title{white-space:nowrap;font-weight:700 !important;color:inherit}
        .pwa-ready-text{white-space:nowrap;font-weight:400 !important;color:inherit}
        .pwa-track{width:100%;height:6px;background:rgba(255,255,255,.22);border-radius:999px;overflow:hidden}
        .pwa-fill{height:100%;width:0%;background:#3b82f6;border-radius:999px;transition:width .2s ease-out}
        .pwa-row{display:flex;justify-content:space-between;align-items:center;gap:12px;white-space:nowrap;font:inherit;color:inherit}
        .pwa-sub{font-size:.82em;opacity:.92;white-space:nowrap;font-variant-numeric:tabular-nums;color:inherit}
        .pwa-desc{display:flex;align-items:center;gap:6px;font-size:.88em;line-height:1.35;opacity:.95;white-space:nowrap;color:inherit}
        .pwa-pill{flex-shrink:0;white-space:nowrap;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);padding:1px 6px;border-radius:6px;font-weight:600;color:inherit}
        .pwa-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}
        .pwa-btn{border:none;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap}
        .pwa-no{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.26);color:inherit}
        .pwa-no:hover{background:rgba(255,255,255,.2)}
        .pwa-yes,#pwa-refresh-btn{background:#3b82f6;color:#fff}
        .pwa-yes:hover,#pwa-refresh-btn:hover{background:#2563eb}
      `;
      document.head.appendChild(s);
    }

    async function activateWaitingWorkerAndReload() {
      if (isReloadingForUpdate) return;
      isReloadingForUpdate = true;
      pendingRefreshReady = false;
      userDismissedPopover = false;
      currentView = 'ready';
      localStorage.setItem(FULLY_CACHED_KEY, 'true');
      if (bundleVersion) localStorage.setItem(CACHED_VERSION_KEY, bundleVersion);
      if (Object.keys(manifestFiles).length) {
        localStorage.setItem(CACHED_FILES_KEY, JSON.stringify(manifestFiles));
      }
      changedFilePaths = new Set();
      deltaBytes = 0;

      let triggeredReload = false;
      const doReload = () => {
        if (triggeredReload) return;
        triggeredReload = true;
        window.location.reload();
      };

      try {
        const reg = pendingUpdateReg || (await navigator.serviceWorker.getRegistration());
        const waiting = reg?.waiting;
        if (waiting) {
          navigator.serviceWorker.addEventListener('controllerchange', doReload, { once: true });
          waiting.postMessage({ type: 'SKIP_WAITING' });
          setTimeout(doReload, 400);
          return;
        }
      } catch (_) {}

      doReload();
    }

    async function measureCacheBytes(cacheName, filterPathsSet) {
      let bytes = 0;
      let count = 0;
      if (!('caches' in window)) return { bytes, count };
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
              const headerLen = Number(resp.headers.get('content-length')) || 0;
              if (headerLen > 0) itemSize = headerLen;
              else {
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

    function getManifestAppTargets(onlyChanged) {
      return Object.keys(manifestFiles)
        .filter((p) => p.startsWith('/app/') && (!onlyChanged || !changedFilePaths.size || changedFilePaths.has(p)))
        .map((relPath) => ({ relPath, size: Number(manifestFiles[relPath]) || 0 }));
    }

    async function warmAppCache(onlyChanged) {
      if (!navigator.onLine || !('caches' in window) || isWarmingApp) return;
      isWarmingApp = true;
      try {
        const targets = getManifestAppTargets(onlyChanged);
        if (!targets.length) return;
        const cache = await caches.open(APP_CACHE_NAME);
        await Promise.all(
          targets.map(async ({ relPath, size }) => {
            const fullUrl = `${window.location.origin}${relPath}`;
            try {
              const r = await fetch(fullUrl, { cache: 'reload' });
              if (r.ok) {
                const buf = await r.clone().arrayBuffer();
                const realBytes = buf.byteLength || size;
                if (realBytes > 0) measuredSizes[relPath] = realBytes;
                await cache.put(fullUrl, r);
              }
            } catch (_) {}
          })
        );
      } catch (_) {}
      finally {
        isWarmingApp = false;
      }
    }

    function renderReadyState(autoShow) {
      ensureStyles();
      syncUpdateBadge();
      syncDropdownCompactMode(true);
      currentView = 'ready';
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box"><div class="pwa-ready-text">Ready for offline use!</div></div>`;
      if (autoShow && !userDismissedPopover) {
        setDropdownOpen(true, false);
      }
    }

    function renderUpdateCompletePrompt(autoShow) {
      ensureStyles();
      pendingRefreshReady = true;
      syncUpdateBadge();
      syncDropdownCompactMode(false);
      currentView = 'refresh';
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box"><div class="pwa-title">Update downloaded</div><div class="pwa-desc"><span>Refresh to apply the latest changes.</span></div><div class="pwa-btns"><button type="button" id="pwa-refresh-btn" class="pwa-btn">Refresh</button></div></div>`;
      host.querySelector('#pwa-refresh-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        activateWaitingWorkerAndReload();
      });
      if (autoShow && !userDismissedPopover) {
        setDropdownOpen(true, false);
      }
    }

    function renderChoiceDialog(isUpdate, autoShow) {
      ensureStyles();
      syncUpdateBadge();
      syncDropdownCompactMode(false);
      currentView = isUpdate ? 'update' : 'prompt';
      const total = isUpdate ? deltaBytes : getStableTotalBytes();
      const sizePill = total > 0 ? `<span class="pwa-pill">${formatSize(total)}</span>` : '';
      const title = isUpdate ? 'Update Offline Cache?' : 'Download for Offline Use?';
      const body = isUpdate ? `<span>Update size</span>${sizePill}` : `<span>Offline bundle size</span>${sizePill}`;
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box"><div class="pwa-title">${title}</div><div class="pwa-desc">${body}</div><div class="pwa-btns"><button type="button" class="pwa-btn pwa-no">No</button><button type="button" class="pwa-btn pwa-yes">Yes</button></div></div>`;
      host.querySelector('.pwa-no').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!isUpdate) {
          localStorage.setItem(OPT_IN_KEY, 'no');
        }
        syncUpdateBadge();
        setDropdownOpen(false, true);
      });
      host.querySelector('.pwa-yes').addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!isUpdate) {
          localStorage.setItem(OPT_IN_KEY, 'yes');
        }
        if (pendingUpdateReg?.waiting) {
          pendingUpdateReg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        await startDownloadFlow(isUpdate, false);
      });
      if (autoShow && !userDismissedPopover) {
        setDropdownOpen(true, false);
      }
    }

    function renderProgress(label, doneBytes, totalBytes, pct, forceOpen) {
      ensureStyles();
      syncDropdownCompactMode(false);
      currentView = 'progress';
      const hasKnownTotal = totalBytes > 0;
      const safeDone = hasKnownTotal ? Math.min(doneBytes, totalBytes) : doneBytes;
      const totalLabel = hasKnownTotal ? formatSize(totalBytes) : '1 KB';
      const leftLabel = hasKnownTotal ? `${formatSize(Math.max(0, totalBytes - safeDone))} left` : '0 KB left';
      const displayPct = hasKnownTotal ? pct : 100;
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box"><div class="pwa-row"><span class="pwa-title">${label}</span><b>${displayPct}%</b></div><div class="pwa-track"><div class="pwa-fill" style="width:${displayPct}%"></div></div><div class="pwa-row pwa-sub"><span>${formatSize(safeDone)} / ${totalLabel}</span><span>${leftLabel}</span></div></div>`;
      if (forceOpen) {
        userDismissedPopover = false;
        setDropdownOpen(true, false);
      } else if (!userDismissedPopover && isDropdownCurrentlyOpen()) {
        setDropdownOpen(true, false);
      }
    }

    async function computeProgressSnapshot(isUpdate) {
      const keys = 'caches' in window ? await caches.keys() : [];
      const precacheKey = keys.find((k) => k.includes('workbox-precache'));
      const filterSet = isUpdate && changedFilePaths.size > 0 ? changedFilePaths : null;
      const precacheStats = precacheKey ? await measureCacheBytes(precacheKey, filterSet) : { bytes: 0, count: 0 };
      const appStats = keys.includes(APP_CACHE_NAME) ? await measureCacheBytes(APP_CACHE_NAME, filterSet) : { bytes: 0, count: 0 };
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

    function startMonitor(isUpdate, showProgressBox) {
      swInstalled = false;
      const label = isUpdate ? 'Downloading update...' : 'Saving for offline use...';
      const initialTotal = isUpdate ? deltaBytes : getStableTotalBytes();
      currentView = 'progress';
      if (showProgressBox && !userDismissedPopover) {
        renderProgress(label, 0, initialTotal, 0, true);
      }
      clearInterval(checkInterval);
      const tick = async () => {
        try {
          const { doneBytes, totalBytes, pct } = await computeProgressSnapshot(isUpdate);
          if (swInstalled && !isWarmingApp) {
            await finishMonitor(isUpdate, totalBytes);
            return;
          }
          if (showProgressBox) {
            renderProgress(label, doneBytes, totalBytes, pct, false);
          }
        } catch (_) {}
      };
      tick();
      checkInterval = setInterval(tick, 400);
    }

    async function finishMonitor(isUpdate, explicitTotal) {
      clearInterval(checkInterval);
      checkInterval = null;
      await computeProgressSnapshot(isUpdate);
      localStorage.setItem(FULLY_CACHED_KEY, 'true');
      if (bundleVersion) localStorage.setItem(CACHED_VERSION_KEY, bundleVersion);
      if (Object.keys(manifestFiles).length) {
        localStorage.setItem(CACHED_FILES_KEY, JSON.stringify(manifestFiles));
      }
      const completedBytes = typeof explicitTotal === 'number' ? explicitTotal : deltaBytes;
      changedFilePaths = new Set();
      deltaBytes = 0;
      if (isUpdate) {
        pendingRefreshReady = true;
        syncUpdateBadge();
        renderUpdateCompletePrompt(true);
        return;
      }
      pendingRefreshReady = false;
      pendingUpdateReg = null;
      syncUpdateBadge();
      if (completedBytes < MB_BYTES) {
        renderReadyState(false);
        return;
      }
      renderReadyState(true);
      setTimeout(() => setDropdownOpen(false, false), 1800);
    }

    async function startDownloadFlow(isUpdate, silentBackground) {
      measuredSizes = {};
      await refreshManifestMeta();
      const targetBytes = isUpdate ? deltaBytes : getStableTotalBytes();
      const runInBackground = Boolean(silentBackground) || (isUpdate && isKbOnlyUpdate(targetBytes));
      startMonitor(isUpdate, !runInBackground);
      const reg = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
      pendingUpdateReg = reg;
      const onInstalled = async () => {
        swInstalled = true;
        if (!isWarmingApp) await finishMonitor(isUpdate, targetBytes);
      };
      if (reg.installing) {
        reg.installing.addEventListener('statechange', (e) => {
          if (e.target.state === 'installed') onInstalled();
        });
      } else if (reg.active) {
        onInstalled();
      }
      await warmAppCache(isUpdate);
      if (swInstalled && !isWarmingApp) {
        await finishMonitor(isUpdate, targetBytes);
      }
    }

    window.rorabinaOfflineDialog = {
      onOpen: async () => {
        userDismissedPopover = false;
        await refreshManifestMeta();
        syncUpdateBadge();
        if (pendingRefreshReady || currentView === 'refresh') {
          renderUpdateCompletePrompt(true);
          return;
        }
        if (currentView === 'progress' && checkInterval) {
          const total = deltaBytes || getStableTotalBytes();
          if (isKbOnlyUpdate(total)) {
            renderReadyState(true);
            return;
          }
          renderProgress('Downloading update...', 0, total, 0, true);
          return;
        }
        if (isInitialDownloadNeeded()) {
          renderChoiceDialog(false, true);
          return;
        }
        if (hasAvailableUpdate()) {
          if (isKbOnlyUpdate(deltaBytes)) {
            await startDownloadFlow(true, true);
          } else {
            await startDownloadFlow(true, false);
          }
          return;
        }
        renderReadyState(true);
      },
      bindHost: () => {
        ensureStyles();
        syncUpdateBadge();
        if (pendingRefreshReady || currentView === 'refresh') {
          renderUpdateCompletePrompt(false);
        } else if (currentView === 'progress' && checkInterval && !isKbOnlyUpdate(deltaBytes)) {
          renderProgress('Downloading update...', 0, deltaBytes || getStableTotalBytes(), 0, false);
        } else if (currentView === 'ready' || (!isInitialDownloadNeeded() && !hasAvailableUpdate())) {
          renderReadyState(false);
        } else if (currentView === 'update') {
          renderChoiceDialog(true, false);
        } else {
          renderChoiceDialog(false, false);
        }
      }
    };

    await refreshManifestMeta();
    const existingReg = await navigator.serviceWorker.getRegistration();
    pendingUpdateReg = existingReg || null;
    const isAlreadyCached = !isInitialDownloadNeeded();
    if (isAlreadyCached) {
      if (bundleVersion && !localStorage.getItem(CACHED_VERSION_KEY)) {
        localStorage.setItem(CACHED_VERSION_KEY, bundleVersion);
      }
      if (Object.keys(manifestFiles).length && !localStorage.getItem(CACHED_FILES_KEY)) {
        localStorage.setItem(CACHED_FILES_KEY, JSON.stringify(manifestFiles));
      }
      if (hasAvailableUpdate()) {
        pendingRefreshReady = false;
        syncUpdateBadge();
        if (isKbOnlyUpdate(deltaBytes)) {
          await startDownloadFlow(true, true);
        } else {
          renderChoiceDialog(true, false);
        }
      } else {
        renderReadyState(false);
      }
      if (existingReg && navigator.onLine) {
        existingReg.addEventListener('updatefound', async () => {
          pendingUpdateReg = existingReg;
          await refreshManifestMeta();
          syncUpdateBadge();
          if (hasAvailableUpdate() && isKbOnlyUpdate(deltaBytes)) {
            await startDownloadFlow(true, true);
          }
        });
        existingReg.update().catch(() => {});
      }
    } else if (localStorage.getItem(OPT_IN_KEY) === 'yes') {
      await startDownloadFlow(false, false);
    } else {
      if (existingReg) await existingReg.unregister();
      syncUpdateBadge();
      renderChoiceDialog(false, false);
    }
  });
}