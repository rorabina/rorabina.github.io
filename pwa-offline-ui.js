/**
 * Rorabina PWA Offline UI
 * Renders popover prompts, progress bars, ready status, and update-downloaded refresh action.
 */
(function initPwaOfflineUi() {
  const OPT_IN_KEY = "pwa_offline_opt_in";

  function ensureStyles() {
    if (document.getElementById("pwa-cache-styles")) return;
    const s = document.createElement("style");
    s.id = "pwa-cache-styles";
    s.textContent = `
      .pwa-popover-box{display:flex;flex-direction:column;gap:8px;padding:0;width:100%;min-width:min(230px,calc(100vw - 32px));max-width:100%;box-sizing:border-box;font:inherit;color:inherit;white-space:normal;overflow-wrap:break-word;text-shadow:0 1px 2px rgba(0,0,0,.35)}
      .pwa-popover-box.is-progress{gap:6px;min-width:max-content}
      .pwa-popover-box.is-ready{width:max-content;min-width:0;max-width:100%;padding:0;gap:0}
      .pwa-title{display:block;line-height:1.25;white-space:normal;overflow-wrap:break-word;min-width:0;max-width:100%;font-weight:700 !important;color:inherit;text-shadow:0 1px 2px rgba(0,0,0,.45)}
      .pwa-popover-box.is-progress .pwa-title{white-space:nowrap;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis}
      .pwa-popover-box.is-progress .pwa-row > b{white-space:nowrap;flex-shrink:0;text-shadow:0 1px 2px rgba(0,0,0,.45)}
      .pwa-ready-text{display:block;line-height:1.25;white-space:nowrap;font-weight:400 !important;color:inherit;text-shadow:0 1px 2px rgba(0,0,0,.4)}
      .pwa-track{width:100%;height:5px;background:rgba(255,255,255,.22);border-radius:999px;overflow:hidden}
      .pwa-fill{height:100%;width:0%;background:#3b82f6;border-radius:999px;transition:width .2s ease-out}
      .pwa-row{display:flex;flex-wrap:nowrap;justify-content:space-between;align-items:center;gap:10px;min-width:0;max-width:100%;line-height:1.25;font:inherit;color:inherit}
      .pwa-sub{font-size:.8em;line-height:1.2;opacity:.92;white-space:nowrap;font-variant-numeric:tabular-nums;color:inherit;text-shadow:0 1px 2px rgba(0,0,0,.38)}
      .pwa-sub > span{white-space:nowrap;flex-shrink:0}
      .pwa-desc{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;max-width:100%;font-size:.88em;line-height:1.3;opacity:.95;white-space:normal;overflow-wrap:break-word;color:inherit;text-shadow:0 1px 2px rgba(0,0,0,.42)}
      .pwa-desc > span{white-space:normal;overflow-wrap:break-word;min-width:0;max-width:100%}
      .pwa-pill{flex-shrink:0;white-space:nowrap;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);padding:1px 6px;border-radius:6px;font-weight:600;color:inherit;text-shadow:0 1px 2px rgba(0,0,0,.35)}
      .pwa-btns{display:flex;flex-direction:row;flex-wrap:nowrap;justify-content:flex-end;align-items:center;gap:8px;margin-top:2px}
      .pwa-btn{flex-shrink:0;border:none;border-radius:8px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.35)}
      .pwa-no{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.26);color:inherit}
      .pwa-no:hover{background:rgba(255,255,255,.2)}
      .pwa-yes,#pwa-refresh-btn{background:#3b82f6;color:#fff}
      .pwa-yes:hover,#pwa-refresh-btn:hover{background:#2563eb}
      #pwa-cache-status{padding:12px 16px;border-radius:8px;box-sizing:border-box}
      #pwa-cache-status.is-ready-compact{width:max-content !important;min-width:0 !important}
      @media (max-width: 480px){
        .pwa-popover-box{gap:8px;min-width:min(220px,calc(100vw - 32px));font-size:.92em}
        .pwa-popover-box.is-progress{gap:5px;min-width:max-content}
        .pwa-popover-box.is-ready{width:max-content;min-width:0}
        .pwa-row{gap:8px}
      }
      @media (max-width: 340px){
        .pwa-ready-text{white-space:normal}
      }
    `;
    document.head.appendChild(s);
  }

  function clearElement(el) {
    if (!el) return;
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function enforceSingleHost(activeHost) {
    const knownHosts = [
      document.getElementById("split-download-dropdown"),
      document.getElementById("pwa-cache-status")
    ];
    knownHosts.forEach((host) => {
      if (!host || host === activeHost) return;
      clearElement(host);
      if (host.id === "pwa-cache-status") {
        host.style.setProperty("display", "none", "important");
      } else if (host.id === "split-download-dropdown") {
        document.getElementById("split-download-wrapper")?.classList.remove("is-open");
        document.getElementById("split-download-toggle-btn")?.setAttribute("aria-expanded", "false");
      }
    });

    document.querySelectorAll(".pwa-popover-box").forEach((box) => {
      if (!activeHost || !activeHost.contains(box)) {
        const parent = box.parentElement;
        box.remove();
        if (parent && parent.id === "pwa-cache-status" && parent !== activeHost) {
          parent.style.setProperty("display", "none", "important");
        }
      }
    });
  }

  function positionDropdown() {
    const topBar = document.getElementById("split-top-nav-bar");
    const wrapper = document.getElementById("split-download-wrapper");
    const dropdown = document.getElementById("split-download-dropdown");
    if (!topBar || !wrapper || !dropdown) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || "1") || 1;
    const topRect = topBar.getBoundingClientRect();
    const wrapRect = wrapper.getBoundingClientRect();
    const offsetPx = Math.round((topRect.bottom - wrapRect.top) / zoom) + 10;
    if (offsetPx > 0) {
      dropdown.style.setProperty("top", `${offsetPx}px`, "important");
    }
    window.positionSplitDownloadDropdown?.();
  }

  function getHostContainer() {
    const dropdown = document.getElementById("split-download-dropdown");
    const wrapper = document.getElementById("split-download-wrapper");
    if (dropdown && wrapper) {
      enforceSingleHost(dropdown);
      const cs = window.getComputedStyle(dropdown);
      if (cs.fontFamily) dropdown.style.setProperty("font-family", cs.fontFamily, "important");
      if (cs.color) dropdown.style.setProperty("color", cs.color, "important");
      return dropdown;
    }

    let fallback = document.getElementById("pwa-cache-status");
    if (!fallback) {
      fallback = document.createElement("div");
      fallback.id = "pwa-cache-status";
      document.body.appendChild(fallback);
    }
    fallback.style.cssText = "position:fixed;top:88px;right:24px;z-index:1060;display:block;";
    enforceSingleHost(fallback);
    return fallback;
  }

  function syncCompactMode(isReadyOnly) {
    const compact = Boolean(isReadyOnly);
    const dropdown = document.getElementById("split-download-dropdown");
    const fallback = document.getElementById("pwa-cache-status");

    if (dropdown) {
      dropdown.classList.toggle("is-ready-compact", compact);
      if (compact) {
        dropdown.style.setProperty("width", "max-content", "important");
        dropdown.style.setProperty("min-width", "0", "important");
      } else {
        dropdown.style.removeProperty("width");
        dropdown.style.removeProperty("min-width");
      }
    }

    if (fallback) {
      fallback.classList.toggle("is-ready-compact", compact);
    }
  }

  window.rorabinaOfflineUi = {
    ensureStyles,
    positionDropdown,
    isOpen: () => Boolean(document.getElementById("split-download-wrapper")?.classList.contains("is-open")),
    setOpen(open, byUserAction, onDismiss) {
      const wrapper = document.getElementById("split-download-wrapper");
      const btn = document.getElementById("split-download-toggle-btn");
      const dropdown = document.getElementById("split-download-dropdown");
      const wasOpen = this.isOpen();
      if (open && dropdown) {
        enforceSingleHost(dropdown);
      }
      if (wrapper) wrapper.classList.toggle("is-open", Boolean(open));
      if (btn) btn.setAttribute("aria-expanded", String(Boolean(open)));
      if (open) {
        positionDropdown();
      } else if (wasOpen && byUserAction && typeof onDismiss === "function") {
        onDismiss();
      }
    },
    renderReady(autoShow, allowAutoOpen) {
      ensureStyles();
      syncCompactMode(true);
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box is-ready"><div class="pwa-ready-text">Ready for offline use!</div></div>`;
      enforceSingleHost(host);
      if (autoShow && allowAutoOpen) this.setOpen(true, false);
    },
    renderUpdateComplete(autoShow, allowAutoOpen, onRefresh) {
      ensureStyles();
      syncCompactMode(false);
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box"><div class="pwa-title">Update downloaded</div><div class="pwa-desc"><span>Refresh to apply the latest changes.</span></div><div class="pwa-btns"><button type="button" id="pwa-refresh-btn" class="pwa-btn">Refresh</button></div></div>`;
      enforceSingleHost(host);
      host.querySelector("#pwa-refresh-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        onRefresh?.();
      });
      if (autoShow && allowAutoOpen) this.setOpen(true, false);
    },
    renderChoice(isUpdate, totalBytes, autoShow, allowAutoOpen, onAccept, onDecline) {
      ensureStyles();
      syncCompactMode(false);
      const fmt = window.rorabinaCacheManager?.formatSize || ((b) => `${b} B`);
      const pill = totalBytes > 0 ? `<span class="pwa-pill">${fmt(totalBytes)}</span>` : "";
      const title = isUpdate ? "Update Offline Cache?" : "Download for Offline Use?";
      const desc = isUpdate ? `<span>Update size</span>${pill}` : `<span>Offline bundle size</span>${pill}`;
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box"><div class="pwa-title">${title}</div><div class="pwa-desc">${desc}</div><div class="pwa-btns"><button type="button" class="pwa-btn pwa-yes">Yes</button><button type="button" class="pwa-btn pwa-no">No</button></div></div>`;
      enforceSingleHost(host);
      host.querySelector(".pwa-yes")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!isUpdate) localStorage.setItem(OPT_IN_KEY, "yes");
        onAccept?.();
      });
      host.querySelector(".pwa-no")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!isUpdate) localStorage.setItem(OPT_IN_KEY, "no");
        onDecline?.();
        this.setOpen(false, true);
      });
      if (autoShow && allowAutoOpen) this.setOpen(true, false);
    },
    renderProgress(label, doneBytes, totalBytes, pct, forceOpen, allowAutoOpen) {
      ensureStyles();
      syncCompactMode(false);
      const fmt = window.rorabinaCacheManager?.formatSize || ((b) => `${b} B`);
      const hasTotal = totalBytes > 0;
      const safeDone = hasTotal ? Math.min(doneBytes, totalBytes) : doneBytes;
      const totalLabel = hasTotal ? fmt(totalBytes) : "1 KB";
      const leftLabel = hasTotal ? `${fmt(Math.max(0, totalBytes - safeDone))} left` : "0 KB left";
      const displayPct = hasTotal ? pct : 100;
      const host = getHostContainer();
      host.innerHTML = `<div class="pwa-popover-box is-progress"><div class="pwa-row"><span class="pwa-title">${label}</span><b>${displayPct}%</b></div><div class="pwa-track"><div class="pwa-fill" style="width:${displayPct}%"></div></div><div class="pwa-row pwa-sub"><span>${fmt(safeDone)} / ${totalLabel}</span><span>${leftLabel}</span></div></div>`;
      enforceSingleHost(host);
      if (forceOpen) {
        this.setOpen(true, false);
      } else if (allowAutoOpen && this.isOpen()) {
        this.setOpen(true, false);
      }
    }
  };
})();