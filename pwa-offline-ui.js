/**
 * Rorabina PWA Offline UI
 * Renders popover prompts, progress bars with Cancel + partial cache cleanup,
 * ready status with Delete + auto-hide, and update-downloaded refresh action.
 */
(function initPwaOfflineUi() {
  const OPT_IN_KEY = "pwa_offline_opt_in";

  function ensureStyles() {
    if (document.getElementById("pwa-cache-styles")) return;
    const s = document.createElement("style");
    s.id = "pwa-cache-styles";
    s.textContent = `
      #split-download-wrapper.is-open #split-download-dropdown {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        z-index: 2000 !important;
      }
      .pwa-popover-box{display:flex;flex-direction:column;gap:8px;padding:8px 14px;width:100%;min-width:min(230px,calc(100vw - 32px));max-width:100%;box-sizing:border-box;font:inherit;color:inherit;white-space:normal;overflow-wrap:break-word}
      .pwa-popover-box.is-progress{gap:6px}
      .pwa-popover-box.is-ready-box{gap:8px;min-width:0}
      .pwa-title{display:block;line-height:1.25;white-space:normal;overflow-wrap:break-word;min-width:0;max-width:100%;font-weight:700 !important;color:inherit}
      .pwa-ready-text{white-space:normal;overflow-wrap:break-word;font-weight:400 !important;color:inherit}
      .pwa-track{width:100%;height:5px;background:rgba(255,255,255,.22);border-radius:999px;overflow:hidden}
      .pwa-fill{height:100%;width:0%;background:#3b82f6;border-radius:999px;transition:width .2s ease-out}
      .pwa-row{display:flex;flex-wrap:nowrap;justify-content:space-between;align-items:center;gap:8px;min-width:0;max-width:100%;line-height:1.25;font:inherit;color:inherit}
      .pwa-sub{font-size:.8em;line-height:1.2;opacity:.92;white-space:normal;overflow-wrap:break-word;font-variant-numeric:tabular-nums;color:inherit}
      .pwa-desc{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;max-width:100%;font-size:.88em;line-height:1.3;opacity:.95;white-space:normal;overflow-wrap:break-word;color:inherit}
      .pwa-desc > span{white-space:normal;overflow-wrap:break-word;min-width:0;max-width:100%}
      .pwa-pill{flex-shrink:0;white-space:nowrap;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);padding:1px 6px;border-radius:6px;font-weight:600;color:inherit}
      .pwa-btns{display:flex;flex-direction:row;flex-wrap:nowrap;justify-content:flex-end;align-items:center;gap:8px;margin-top:2px}
      .pwa-btn{flex-shrink:0;border:none;border-radius:999px;padding:6px 14px;font-size:.85em;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap}
      .pwa-no,.pwa-cancel,.pwa-delete{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.26);color:inherit}
      .pwa-no:hover,.pwa-cancel:hover,.pwa-delete:hover{background:rgba(255,255,255,.2)}
      .pwa-yes,#pwa-refresh-btn{background:#3b82f6;color:#fff}
      .pwa-yes:hover,#pwa-refresh-btn:hover{background:#2563eb}
      @media (max-width: 480px){
        .pwa-popover-box{gap:8px;padding:8px 14px;min-width:min(220px,calc(100vw - 32px));font-size:.92em}
        .pwa-popover-box.is-progress{gap:5px}
        .pwa-row{gap:6px}
      }
    `;
    (document.head || document.documentElement).appendChild(s);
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
    if (!wrapper || !dropdown) return;

    if (typeof window.rorabinaGlassNav?.positionDropdownBelowTopBar === "function") {
      window.rorabinaGlassNav.positionDropdownBelowTopBar(wrapper, dropdown);
    } else if (topBar) {
      const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || "1") || 1;
      const topRect = topBar.getBoundingClientRect();
      const wrapRect = wrapper.getBoundingClientRect();
      const offsetPx = Math.round((topRect.bottom - wrapRect.top) / zoom) + 10;
      if (offsetPx > 0) {
        dropdown.style.setProperty("top", `${offsetPx}px`, "important");
      }
    }

    dropdown.style.setProperty("display", "block", "important");
    dropdown.style.setProperty("visibility", "visible", "important");
    dropdown.style.setProperty("opacity", "1", "important");
    dropdown.style.setProperty("z-index", "2000", "important");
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
    fallback.style.cssText = "position:fixed;top:88px;right:24px;z-index:2000;display:block;";
    enforceSingleHost(fallback);
    return fallback;
  }

  function syncCompactMode(isReadyOnly) {
    document
      .getElementById("split-download-dropdown")
      ?.classList.toggle("is-ready-compact", Boolean(isReadyOnly));
  }

  function hidePopoverHost(host) {
    const wrapper = document.getElementById("split-download-wrapper");
    const btn = document.getElementById("split-download-toggle-btn");
    const dropdown = document.getElementById("split-download-dropdown");
    if (wrapper) wrapper.classList.remove("is-open");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (dropdown) {
      dropdown.style.setProperty("display", "none", "important");
      dropdown.style.setProperty("visibility", "hidden", "important");
    }
    if (host && host.id === "pwa-cache-status") {
      host.style.setProperty("display", "none", "important");
    }
  }

  window.rorabinaOfflineUi = {
    ensureStyles,
    positionDropdown,
    syncCompactMode,
    isOpen: () => Boolean(document.getElementById("split-download-wrapper")?.classList.contains("is-open")),
    setOpen(open, byUserAction, onDismiss) {
      ensureStyles();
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
      } else {
        if (dropdown) {
          dropdown.style.setProperty("display", "none", "important");
          dropdown.style.setProperty("visibility", "hidden", "important");
        }
        if (wasOpen && byUserAction && typeof onDismiss === "function") {
          onDismiss();
        }
      }
    },
    renderReady(autoShow, allowAutoOpen, onDelete) {
      ensureStyles();
      syncCompactMode(true);
      const host = getHostContainer();
      host.innerHTML =
        `<div class="pwa-popover-box is-ready-box">` +
          `<div class="pwa-ready-text">Ready for offline use!</div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-delete">Delete</button>` +
          `</div>` +
        `</div>`;
      enforceSingleHost(host);
      host.querySelector(".pwa-delete")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        hidePopoverHost(host);
        if (typeof onDelete === "function") {
          await onDelete();
        } else if (window.rorabinaCacheManager?.deleteOfflineFiles) {
          await window.rorabinaCacheManager.deleteOfflineFiles();
        }
      });
      if (autoShow && allowAutoOpen) this.setOpen(true, false);
    },
    renderUpdateComplete(autoShow, allowAutoOpen, onRefresh) {
      ensureStyles();
      syncCompactMode(false);
      const host = getHostContainer();
      host.innerHTML =
        `<div class="pwa-popover-box">` +
          `<div class="pwa-title">Update complete, refresh the page?</div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-no">No</button>` +
            `<button type="button" id="pwa-refresh-btn" class="pwa-btn pwa-yes">Yes</button>` +
          `</div>` +
        `</div>`;
      enforceSingleHost(host);
      host.querySelector(".pwa-no")?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.setOpen(false, true);
      });
      host.querySelector("#pwa-refresh-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        onRefresh?.();
      });
      if (autoShow && allowAutoOpen) this.setOpen(true, false);
    },
    renderDownloadPrompt(autoShow, allowAutoOpen, sizeLabel, onConfirm) {
      ensureStyles();
      syncCompactMode(false);
      const host = getHostContainer();
      const pillHtml = sizeLabel
        ? `<span class="pwa-pill">${sizeLabel}</span>`
        : ``;
      host.innerHTML =
        `<div class="pwa-popover-box">` +
          `<div class="pwa-title">Download for Offline Use?</div>` +
          `<div class="pwa-desc"><span>Save pages and tools for offline access.</span>${pillHtml}</div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-no">No</button>` +
            `<button type="button" class="pwa-btn pwa-yes">Yes</button>` +
          `</div>` +
        `</div>`;
      enforceSingleHost(host);
      host.querySelector(".pwa-no")?.addEventListener("click", (e) => {
        e.stopPropagation();
        hidePopoverHost(host);
      });
      host.querySelector(".pwa-yes")?.addEventListener("click", (e) => {
        e.stopPropagation();
        onConfirm?.();
      });
      if (autoShow && allowAutoOpen) this.setOpen(true, true);
    },
    renderProgress(label, doneText, totalText, pct, onCancel) {
      ensureStyles();
      syncCompactMode(false);
      const host = getHostContainer();
      const clampedPct = Math.max(0, Math.min(100, Number(pct) || 0));
      host.innerHTML =
        `<div class="pwa-popover-box is-progress">` +
          `<div class="pwa-title">${label || "Saving for offline use..."}</div>` +
          `<div class="pwa-track"><div class="pwa-fill" style="width:${clampedPct}%"></div></div>` +
          `<div class="pwa-row">` +
            `<span class="pwa-sub">${doneText || "0.00 MB"} / ${totalText || "0.00 MB"}</span>` +
            `<span class="pwa-sub">${clampedPct}%</span>` +
          `</div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-cancel">Cancel</button>` +
          `</div>` +
        `</div>`;
      enforceSingleHost(host);
      host.querySelector(".pwa-cancel")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        hidePopoverHost(host);
        if (typeof onCancel === "function") {
          await onCancel();
        } else if (window.rorabinaCacheManager?.cancelOfflineDownload) {
          await window.rorabinaCacheManager.cancelOfflineDownload();
        }
      });
    },
    updateProgressValues(doneText, totalText, pct) {
      const host = getHostContainer();
      if (!host) return;
      const clampedPct = Math.max(0, Math.min(100, Number(pct) || 0));
      const fill = host.querySelector(".pwa-fill");
      if (fill) fill.style.width = `${clampedPct}%`;
      const subs = host.querySelectorAll(".pwa-row .pwa-sub");
      if (subs[0]) subs[0].textContent = `${doneText || "0.00 MB"} / ${totalText || "0.00 MB"}`;
      if (subs[1]) subs[1].textContent = `${clampedPct}%`;
    }
  };

  try {
    localStorage.removeItem(OPT_IN_KEY);
  } catch (_) {}
})();