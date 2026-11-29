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
    document
      .querySelectorAll('a[href="/"], a[href$="index.html"], .navbar-brand, a.nav-link[href*="index"]')
      .forEach((el) => {
        el.addEventListener('click', () => localStorage.removeItem('pwa_last_page'));
      });
  });

  document.addEventListener('visibilitychange', () =>
    document.visibilityState === 'visible' ? restorePage() : savePage()
  );
  window.addEventListener('pageshow', restorePage);
})();

// 2. Service Worker Opt-In Registration, Live Byte Progress & Minimizable Prompt
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    const OPT_IN_KEY = 'pwa_offline_opt_in';
    const MINIMIZED_KEY = 'pwa_offline_minimized';
    const APP_CACHE_NAME = 'rorabina-web-utilities-app';

    let barContainer = document.getElementById('pwa-cache-status');
    let checkInterval = null;
    let manifestFiles = {};
    let measuredSizes = {};
    let initialBundleBytes = Number(window.__PWA_BUNDLE_BYTES__) || 0;
    let totalCount = 0;
    let isWarmingApp = false;
    let swInstalled = false;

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

    function getKnownTotalBytes() {
      const allKeys = new Set([...Object.keys(manifestFiles), ...Object.keys(measuredSizes)]);
      let sumKnown = 0;
      for (const k of allKeys) {
        const mSize = Number(manifestFiles[k]) || 0;
        const rSize = Number(measuredSizes[k]) || 0;
        sumKnown += Math.max(mSize, rSize);
      }
      return Math.max(initialBundleBytes, sumKnown);
    }

    try {
      const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.files && typeof data.files === 'object') {
          for (const [k, v] of Object.entries(data.files)) {
            manifestFiles[normalizePath(k)] = Number(v) || 0;
          }
          totalCount = Object.keys(manifestFiles).length;
          const sum = Object.values(manifestFiles).reduce((a, b) => a + b, 0);
          initialBundleBytes = Math.max(Number(data?.totalBytes) || 0, sum, initialBundleBytes);
        }
      }
    } catch (_) {}

    function ensureWidget() {
      if (!barContainer) {
        barContainer = document.createElement('div');
        barContainer.id = 'pwa-cache-status';
        document.body.appendChild(barContainer);
      }
      if (!document.getElementById('pwa-cache-styles')) {
        const s = document.createElement('style');
        s.id = 'pwa-cache-styles';
        s.textContent = `
          #pwa-cache-status{position:fixed;bottom:20px;right:20px;z-index:99999;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:13px;transition:opacity .3s,transform .3s}
          .pwa-card{
            position:relative;
            overflow:hidden;
            background:transparent;
            color:#fff;
            padding:14px 16px;
            border-radius:20px;
            border:1px solid rgba(255,255,255,.28);
            box-shadow:0 8px 28px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.35);
            display:flex;
            flex-direction:column;
            gap:9px;
            min-width:270px;
            max-width:340px;
            text-shadow:0 1px 2px rgba(0,0,0,.45);
            transition:border-color .25s ease,box-shadow .25s ease;
          }
          .pwa-card:hover{border-color:rgba(255,255,255,.42)}
          .pwa-card::before{
            content:"";
            position:absolute;
            inset:0;
            border-radius:20px;
            background:rgba(255,255,255,.025);
            backdrop-filter:blur(14px) saturate(140%);
            -webkit-backdrop-filter:blur(14px) saturate(140%);
            z-index:-1;
            pointer-events:none;
            transition:background-color .25s ease;
          }
          .pwa-card:hover::before{background:rgba(255,255,255,.05)}
          .pwa-track{width:100%;height:6px;background:rgba(255,255,255,.22);border-radius:999px;overflow:hidden}
          .pwa-fill{height:100%;width:0%;background:#3b82f6;border-radius:999px;transition:width .2s ease-out}
          .pwa-row{display:flex;justify-content:space-between;align-items:center;gap:8px}
          .pwa-sub{font-size:11.5px;color:rgba(255,255,255,.88);font-variant-numeric:tabular-nums}
          .pwa-desc{font-size:12.5px;color:rgba(255,255,255,.9);line-height:1.4}
          .pwa-pill{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#fff;padding:1px 6px;border-radius:6px;font-weight:600}
          .pwa-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:2px}
          .pwa-btn{border:none;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;transition:background-color .2s ease,border-color .2s ease}
          .pwa-no{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.24);color:#fff}
          .pwa-no:hover{background:rgba(255,255,255,.18)}
          .pwa-yes,#pwa-refresh-btn{background:#3b82f6;color:#fff}
          .pwa-yes:hover,#pwa-refresh-btn:hover{background:#2563eb}
          .pwa-mini{
            position:relative;
            overflow:hidden;
            background:transparent;
            color:#fff;
            border:1px solid rgba(255,255,255,.28);
            box-shadow:0 8px 28px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.35);
            border-radius:999px;
            padding:8px 14px;
            font-size:12px;
            font-weight:600;
            cursor:pointer;
            display:inline-flex;
            align-items:center;
            gap:7px;
            text-shadow:0 1px 2px rgba(0,0,0,.45);
            transition:border-color .25s ease,box-shadow .25s ease;
          }
          .pwa-mini:hover{border-color:rgba(255,255,255,.42)}
          .pwa-mini::before{
            content:"";
            position:absolute;
            inset:0;
            border-radius:999px;
            background:rgba(255,255,255,.025);
            backdrop-filter:blur(14px) saturate(140%);
            -webkit-backdrop-filter:blur(14px) saturate(140%);
            z-index:-1;
            pointer-events:none;
            transition:background-color .25s ease;
          }
          .pwa-mini:hover::before{background:rgba(255,255,255,.05)}
          .pwa-dot{width:7px;height:7px;border-radius:50%;background:#3b82f6}
        `;
        document.head.appendChild(s);
      }
      return barContainer;
    }

    async function measureCacheBytes(cacheName) {
      let bytes = 0;
      let count = 0;
      if (!('caches' in window)) return { bytes, count };
      try {
        const cache = await caches.open(cacheName);
        const reqs = await cache.keys();
        count = reqs.length;
        for (const req of reqs) {
          const norm = normalizePath(req.url);
          if (measuredSizes[norm]) {
            bytes += measuredSizes[norm];
            continue;
          }
          let itemSize = Number(manifestFiles[norm]) || 0;
          if (!itemSize) {
            const resp = await cache.match(req);
            if (resp) {
              const headerLen = Number(resp.headers.get('content-length')) || 0;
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

    function getManifestAppTargets() {
      return Object.keys(manifestFiles)
        .filter((p) => p.startsWith('/app/'))
        .map((relPath) => ({
          relPath,
          size: Number(manifestFiles[relPath]) || 0
        }));
    }

    async function warmAppCache() {
      if (!navigator.onLine || !('caches' in window) || isWarmingApp) return;
      isWarmingApp = true;
      try {
        const targets = getManifestAppTargets();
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
                if (realBytes > 0) {
                  measuredSizes[relPath] = realBytes;
                  manifestFiles[relPath] = Math.max(manifestFiles[relPath] || 0, realBytes);
                }
                await cache.put(fullUrl, r);
              }
            } catch (_) {}
          })
        );
      } catch (_) {
      } finally {
        isWarmingApp = false;
      }
    }

    function renderProgress(label, doneBytes, liveTotalBytes, pct, showRefresh) {
      if (!navigator.onLine) return;
      const c = ensureWidget();
      const safeTotal = Math.max(liveTotalBytes, doneBytes);
      const left = Math.max(0, safeTotal - doneBytes);
      c.innerHTML = `<div class="pwa-card"><div class="pwa-row"><b>${label}</b><b>${pct}%</b></div><div class="pwa-track"><div class="pwa-fill" style="width:${pct}%"></div></div><div class="pwa-row pwa-sub"><span>${formatSize(doneBytes)} / ${formatSize(safeTotal)}</span><span>${formatSize(left)} left</span></div>${showRefresh ? '<div class="pwa-row pwa-sub" style="margin-top:4px"><span>Update ready.</span><button id="pwa-refresh-btn" class="pwa-btn" type="button">Refresh</button></div>' : ''}</div>`;
      document.getElementById('pwa-refresh-btn')?.addEventListener('click', () => window.location.reload());
    }

    async function computeProgressSnapshot() {
      const keys = 'caches' in window ? await caches.keys() : [];
      const precacheKey = keys.find((k) => k.includes('workbox-precache'));
      const precacheStats = precacheKey ? await measureCacheBytes(precacheKey) : { bytes: 0, count: 0 };
      const appStats = keys.includes(APP_CACHE_NAME) ? await measureCacheBytes(APP_CACHE_NAME) : { bytes: 0, count: 0 };

      const doneBytes = precacheStats.bytes + appStats.bytes;
      const doneCount = precacheStats.count + appStats.count;
      const knownTotal = getKnownTotalBytes();
      const liveTotalBytes = Math.max(knownTotal, doneBytes);
      const knownCount = Math.max(totalCount, doneCount);

      let pct = 0;
      if (liveTotalBytes > 0) pct = Math.min(Math.round((doneBytes / liveTotalBytes) * 100), 99);
      else if (knownCount > 0) pct = Math.min(Math.round((doneCount / knownCount) * 100), 99);

      return { doneBytes, liveTotalBytes, pct };
    }

    function startMonitor(isUpdate) {
      if (!navigator.onLine) return;
      swInstalled = false;
      const label = isUpdate ? 'Downloading update...' : 'Saving for offline use...';
      renderProgress(label, 0, Math.max(getKnownTotalBytes(), 1), 0, false);
      clearInterval(checkInterval);

      const tick = async () => {
        try {
          const { doneBytes, liveTotalBytes, pct } = await computeProgressSnapshot();
          if (swInstalled && !isWarmingApp) {
            await finishMonitor(isUpdate, liveTotalBytes);
            return;
          }
          renderProgress(label, doneBytes, liveTotalBytes, pct, false);
        } catch (_) {}
      };

      tick();
      checkInterval = setInterval(tick, 400);
    }

    async function finishMonitor(isUpdate, explicitTotal) {
      clearInterval(checkInterval);
      const snap = await computeProgressSnapshot();
      const finalBytes = Math.max(explicitTotal || 0, snap.liveTotalBytes, snap.doneBytes);
      renderProgress(
        isUpdate ? 'Update cached!' : 'Ready for offline use!',
        finalBytes,
        finalBytes,
        100,
        isUpdate
      );
      if (!isUpdate) {
        localStorage.setItem('pwa_fully_cached', 'true');
        setTimeout(() => document.getElementById('pwa-cache-status')?.remove(), 2400);
      }
    }

    function registerSW(existingOptIn) {
      if (!localStorage.getItem('pwa_fully_cached')) startMonitor(false);
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          const hadCtrl = Boolean(navigator.serviceWorker.controller);
          const onInstalled = async () => {
            swInstalled = true;
            if (!isWarmingApp) await finishMonitor(hadCtrl);
          };

          if (reg.installing) {
            reg.installing.addEventListener('statechange', (e) => {
              if (e.target.state === 'installed') onInstalled();
            });
          } else if (reg.active) {
            onInstalled();
          }

          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            if (hadCtrl) startMonitor(true);
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed') onInstalled();
            });
          });

          if (existingOptIn && navigator.onLine) reg.update().catch(() => {});
        })
        .catch((err) => console.error('SW Registration Failed:', err));
    }

    function renderMini() {
      if (!navigator.onLine) return;
      const approxTotal = getKnownTotalBytes();
      const c = ensureWidget();
      c.innerHTML = `<button type="button" class="pwa-mini"><span class="pwa-dot"></span><span>Offline Download${approxTotal > 0 ? ` (${formatSize(approxTotal)})` : ''}</span></button>`;
      c.querySelector('.pwa-mini').addEventListener('click', () => {
        localStorage.removeItem(MINIMIZED_KEY);
        renderPrompt();
      });
    }

    function renderPrompt() {
      if (!navigator.onLine) return;
      const approxTotal = getKnownTotalBytes();
      const c = ensureWidget();
      c.innerHTML = `<div class="pwa-card"><div class="pwa-row"><b>Download for Offline Use?</b></div><div class="pwa-desc">Download offline bundle (<span class="pwa-pill">${approxTotal > 0 ? formatSize(approxTotal) : 'Unknown size'}</span> initial; updates dynamically as files are tallied).</div><div class="pwa-btns"><button type="button" class="pwa-btn pwa-no">No</button><button type="button" class="pwa-btn pwa-yes">Yes</button></div></div>`;
      c.querySelector('.pwa-no').addEventListener('click', () => {
        localStorage.setItem(MINIMIZED_KEY, 'true');
        renderMini();
      });
      c.querySelector('.pwa-yes').addEventListener('click', async () => {
        localStorage.setItem(OPT_IN_KEY, 'true');
        localStorage.removeItem(MINIMIZED_KEY);
        registerSW(false);
        await warmAppCache();
        if (swInstalled) await finishMonitor(false);
      });
    }

    if (localStorage.getItem(OPT_IN_KEY) === 'true' || localStorage.getItem('pwa_fully_cached') === 'true') {
      registerSW(true);
      await warmAppCache();
      if (swInstalled && checkInterval) {
        const snap = await computeProgressSnapshot();
        await finishMonitor(false, snap.liveTotalBytes);
      }
    } else {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.unregister();
      localStorage.getItem(MINIMIZED_KEY) === 'true' ? renderMini() : renderPrompt();
    }
  });
}
