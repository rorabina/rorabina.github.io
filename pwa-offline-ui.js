/**
 * Rorabina PWA Offline UI
 * Renders popover prompts, progress bars, and ready/update states.
 */
(function initPwaOfflineUi() {
  const OPT_IN_KEY = "pwa_offline_opt_in";

  function isStandaloneAppContext() {
    if (typeof window.rorabinaPwaState?.isStandaloneApp === "function") {
      return Boolean(window.rorabinaPwaState.isStandaloneApp());
    }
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

  function hideLegacyReadyHost() {
    const legacy = document.getElementById("pwa-cache-status");
    if (legacy) {
      while (legacy.firstChild) {
        legacy.removeChild(legacy.firstChild);
      }
      legacy.style.setProperty("display", "none", "important");
    }
  }

  function ensureStyles() {
    hideLegacyReadyHost();
    if (document.getElementById("pwa-cache-styles")) return;
    const s = document.createElement("style");
    s.id = "pwa-cache-styles";
    s.textContent = `
      #pwa-cache-status {
        display: none !important;
      }
      #split-download-wrapper.is-open #split-download-dropdown {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        z-index: 2050 !important;
      }
      .pwa-popover-box{display:flex;flex-direction:column;gap:8px;padding:8px 14px;width:100%;min-width:min(230px,calc(100vw - 32px));max-width:calc(100vw - 24px);box-sizing:border-box;font:inherit;color:inherit;white-space:normal;overflow-wrap:break-word}
      .pwa-popover-box.is-progress{gap:6px}
      .pwa-popover-box.is-ready-box{gap:0;min-width:0}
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
      .pwa-no{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.26);color:inherit}
      .pwa-no:hover{background:rgba(255,255,255,.2)}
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

  function getHostContainer() {
    hideLegacyReadyHost();
    const dropdown = document.getElementById("split-download-dropdown");
    const wrapper = document.getElementById("split-download-wrapper");
    if (dropdown && wrapper) {
      const cs = window.getComputedStyle(dropdown);
      if (cs.fontFamily) dropdown.style.setProperty("font-family", cs.fontFamily, "important");
      if (cs.color) dropdown.style.setProperty("color", cs.color, "important");
      return dropdown;
    }
    return null;
  }

  function clampDropdownToViewport(dropdown) {
    if (!dropdown) return;
    const margin = 12;
    dropdown.style.setProperty("max-width", `calc(100vw - ${margin * 2}px)`, "important");
    dropdown.style.setProperty("box-sizing", "border-box", "important");

    const rect = dropdown.getBoundingClientRect();
    if (!rect.width) return;

    if (rect.left < margin || rect.right > window.innerWidth - margin) {
      dropdown.style.setProperty("transform", "none", "important");
      dropdown.style.setProperty("right", "auto", "important");
      const currentLeft = parseFloat(window.getComputedStyle(dropdown).left) || 0;
      const adjustedRect = dropdown.getBoundingClientRect();
      let nextLeft = currentLeft;
      if (adjustedRect.left < margin) {
        nextLeft += margin - adjustedRect.left;
      } else if (adjustedRect.right > window.innerWidth - margin) {
        nextLeft -= adjustedRect.right - (window.innerWidth - margin);
      }
      dropdown.style.setProperty("left", `${Math.max(margin, Math.round(nextLeft))}px`, "important");
    }
  }

  function applyDropdownOpenStyles(dropdown) {
    if (!dropdown) return;
    dropdown.style.setProperty("display", "block", "important");
    dropdown.style.setProperty("visibility", "visible", "important");
    dropdown.style.setProperty("opacity", "1", "important");
    dropdown.style.setProperty("z-index", "2050", "important");
    clampDropdownToViewport(dropdown);
  }

  window.rorabinaOfflineUi = {
    ensureStyles,
    positionDropdown() {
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
      window.positionSplitDownloadDropdown?.();
      applyDropdownOpenStyles(dropdown);
      requestAnimationFrame(() => {
        if (wrapper.classList.contains("is-open")) {
          applyDropdownOpenStyles(dropdown);
        }
      });
    },
    syncCompactMode(isReadyOnly) {
      document
        .getElementById("split-download-dropdown")
        ?.classList.toggle("is-ready-compact", Boolean(isReadyOnly));
    },
    isOpen: () => Boolean(document.getElementById("split-download-wrapper")?.classList.contains("is-open")),
    setOpen(open, byUserAction, onDismiss) {
      ensureStyles();
      hideLegacyReadyHost();
      const wrapper = document.getElementById("split-download-wrapper");
      const btn = document.getElementById("split-download-toggle-btn");
      const dropdown = document.getElementById("split-download-dropdown");
      const wasOpen = this.isOpen();
      if (open && !isStandaloneAppContext()) {
        if (wrapper) wrapper.classList.remove("is-open");
        if (btn) btn.setAttribute("aria-expanded", "false");
        if (dropdown) {
          dropdown.style.setProperty("display", "none", "important");
          dropdown.style.setProperty("visibility", "hidden", "important");
        }
        return;
      }
      if (wrapper) wrapper.classList.toggle("is-open", Boolean(open));
      if (btn) btn.setAttribute("aria-expanded", String(Boolean(open)));
      if (open) {
        this.positionDropdown();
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
    renderReady(autoShow, allowAutoOpen) {
      if (!isStandaloneAppContext()) return;
      ensureStyles();
      this.syncCompactMode(true);
      const host = getHostContainer();
      if (!host) return;
      host.innerHTML =
        `<div class="pwa-popover-box is-ready-box">` +
          `<div class="pwa-ready-text">Ready for offline use!</div>` +
        `</div>`;
      if (autoShow && allowAutoOpen) this.setOpen(true, false);
    },
    renderDownloadPrompt(autoShow, allowAutoOpen, sizeLabel, onConfirm) {
      if (!isStandaloneAppContext()) return;
      ensureStyles();
      this.syncCompactMode(false);
      const host = getHostContainer();
      if (!host) return;
      const sizeText = sizeLabel ? ` ${sizeLabel}` : ``;
      host.innerHTML =
        `<div class="pwa-popover-box">` +
          `<div class="pwa-title">Download for Offline Use?</div>` +
          `<div class="pwa-desc"><span>Total offline bundle size:${sizeText}</span></div>` +
          `<div class="pwa-btns">` +
            `<button type="button" class="pwa-btn pwa-no">No</button>` +
            `<button type="button" class="pwa-btn pwa-yes">Yes</button>` +
          `</div>` +
        `</div>`;
      host.querySelector(".pwa-no")?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.setOpen(false, false);
      });
      host.querySelector(".pwa-yes")?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        onConfirm?.();
      });
      if (autoShow && allowAutoOpen) this.setOpen(true, true);
    },
    renderProgress(label, doneText, totalText, pct) {
      if (!isStandaloneAppContext()) return;
      ensureStyles();
      this.syncCompactMode(false);
      const host = getHostContainer();
      if (!host) return;
      const clampedPct = Math.max(0, Math.min(100, Number(pct) || 0));
      host.innerHTML =
        `<div class="pwa-popover-box is-progress">` +
          `<div class="pwa-title">${label || "Saving for offline use..."}</div>` +
          `<div class="pwa-track"><div class="pwa-fill" style="width:${clampedPct}%"></div></div>` +
          `<div class="pwa-row">` +
            `<span class="pwa-sub">${doneText || "0.00 MB"} / ${totalText || "0.00 MB"}</span>` +
            `<span class="pwa-sub">${clampedPct}%</span>` +
          `</div>` +
        `</div>`;
      this.setOpen(true, false);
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

  hideLegacyReadyHost();
  try {
    localStorage.removeItem(OPT_IN_KEY);
  } catch (_) {}
})();