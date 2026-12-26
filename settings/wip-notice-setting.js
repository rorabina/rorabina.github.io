(() => {
  const MARKER = "NULL4";
  const STYLE_ID = "rorabina-wip-notice-style";
  const OVERLAY_ID = "rorabina-wip-overlay";
  const ACTION_TEAL = "#086784";
  const ACTION_TEAL_HOVER = "#0d84a8";
  const NAV_SAFE_SELECTOR = "#split-top-nav-bar, #split-bottom-nav-bar";

  function findAndHideMarkerBlock() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes(MARKER)) {
        const host =
          node.parentElement?.closest("section, footer, .mbr-section, .card, div") ||
          node.parentElement;
        if (host && host !== document.body) {
          host.style.setProperty("display", "none", "important");
          host.setAttribute("aria-hidden", "true");
          host.dataset.wipMarkerHidden = "true";
        }
        return true;
      }
    }
    return false;
  }

  function isDarkTheme() {
    const root = document.documentElement;
    const resolved = root.getAttribute("data-rorabina-theme-resolved");
    if (resolved === "dark") return true;
    if (resolved === "light") return false;
    return root.classList.contains("rorabina-dark-active");
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      html.rorabina-wip-active,
      html.rorabina-wip-active body {
        overflow: hidden !important;
        overscroll-behavior: none !important;
      }

      html.rorabina-wip-active :is(video, iframe, embed, object) {
        pointer-events: none !important;
      }

      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        z-index: 1040;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: rgba(0, 0, 0, 0.28);
        backdrop-filter: blur(12px) saturate(135%);
        -webkit-backdrop-filter: blur(12px) saturate(135%);
        pointer-events: auto;
        touch-action: none;
      }

      #${OVERLAY_ID} .wip-card.rorabina-glass-popover {
        width: min(440px, 100%);
        max-height: none !important;
        overflow: visible !important;
        padding: 24px 22px !important;
        border-radius: 8px !important;
        text-align: center;
        pointer-events: auto;
        touch-action: auto;
        background: rgba(247, 247, 247, 0.78) !important;
        color: #232323 !important;
        border: 1px solid rgba(255, 255, 255, 0.65) !important;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18) !important;
        backdrop-filter: blur(16px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
      }

      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card.rorabina-glass-popover {
        background: rgba(15, 23, 42, 0.78) !important;
        color: #edefeb !important;
        border: 1px solid rgba(237, 239, 235, 0.24) !important;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45) !important;
      }

      #${OVERLAY_ID} .wip-title {
        margin: 0 0 8px;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        font-weight: 700 !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
        line-height: 1.35;
        color: inherit !important;
      }

      #${OVERLAY_ID} .wip-body {
        margin: 0 0 18px;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        font-weight: 400 !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
        line-height: 1.5;
        color: inherit !important;
      }

      #${OVERLAY_ID} .wip-action,
      html.rorabina-dark-active #${OVERLAY_ID} .wip-action {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px 16px;
        border-radius: 8px !important;
        text-decoration: none !important;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        font-weight: 600 !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
        color: #edefeb !important;
        background: ${ACTION_TEAL} !important;
        background-color: ${ACTION_TEAL} !important;
        border: 1px solid rgba(8, 103, 132, 0.85) !important;
        transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
      }

      #${OVERLAY_ID} .wip-action:is(:hover, :focus-visible),
      html.rorabina-dark-active #${OVERLAY_ID} .wip-action:is(:hover, :focus-visible) {
        background: ${ACTION_TEAL_HOVER} !important;
        background-color: ${ACTION_TEAL_HOVER} !important;
        border-color: ${ACTION_TEAL_HOVER} !important;
        color: #edefeb !important;
      }
    `;
    document.head.appendChild(style);
  }

  function lockBackgroundMediaAndElements(overlay) {
    document.documentElement.classList.add("rorabina-wip-active");

    Array.from(document.body.children).forEach((child) => {
      if (child === overlay || child.matches(NAV_SAFE_SELECTOR)) return;
      if ("inert" in child && !child.hasAttribute("data-wip-inert-applied")) {
        child.inert = true;
        child.setAttribute("data-wip-inert-applied", "true");
      }
    });

    document.querySelectorAll("video").forEach((video) => {
      try {
        video.pause();
        video.muted = true;
        if (video.hasAttribute("controls")) {
          video.dataset.wipHadControls = "true";
          video.removeAttribute("controls");
        }
      } catch (_) {}
    });
  }

  function bindBackgroundInteractionGuard(overlay) {
    if (document.documentElement.dataset.rorabinaWipGuardBound) return;
    document.documentElement.dataset.rorabinaWipGuardBound = "true";

    const blockEvent = (event) => {
      if (!document.documentElement.classList.contains("rorabina-wip-active")) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (overlay.contains(target) || target.closest(NAV_SAFE_SELECTOR)) return;

      event.preventDefault();
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") {
        event.stopImmediatePropagation();
      }
    };

    ["pointerdown", "mousedown", "touchstart", "click", "dblclick", "contextmenu"].forEach((type) => {
      document.addEventListener(type, blockEvent, { capture: true, passive: false });
    });

    document.addEventListener(
      "keydown",
      (event) => {
        if (!document.documentElement.classList.contains("rorabina-wip-active")) return;
        const active = document.activeElement;
        if (active && (overlay.contains(active) || active.closest(NAV_SAFE_SELECTOR))) {
          if (event.key === "Escape") event.preventDefault();
          return;
        }
        if (["Enter", " ", "Spacebar", "ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(event.key)) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      { capture: true }
    );
  }

  function resolveBodyFontSize(sample) {
    const rootVal = document.documentElement.style.getPropertyValue("--rorabina-body-font-size")?.trim();
    if (rootVal) return rootVal;
    const bodyCs = document.body ? window.getComputedStyle(document.body) : null;
    if (bodyCs?.fontSize) return bodyCs.fontSize;
    return sample ? window.getComputedStyle(sample).fontSize : "";
  }

  function syncThemeAndTypography() {
    const overlay = document.getElementById(OVERLAY_ID);
    const card = overlay?.querySelector(".wip-card");
    if (!overlay || !card) return;

    overlay.dataset.wipTheme = isDarkTheme() ? "dark" : "light";
    window.rorabinaGlassNavTypography?.syncAllNavTypography?.();

    const sample =
      document.querySelector("#split-download-dropdown, .split-download-dropdown, .rorabina-glass-popover:not(.wip-card)") ||
      document.querySelector("nav.navbar .nav-link");
    const bodyFontSize = resolveBodyFontSize(sample);
    if (!sample && !bodyFontSize) return;

    const cs = sample ? window.getComputedStyle(sample) : null;
    const title = card.querySelector(".wip-title");
    const body = card.querySelector(".wip-body");
    const action = card.querySelector(".wip-action");

    if (cs?.fontFamily) {
      [card, title, body, action].forEach((el) => {
        el?.style.setProperty("font-family", cs.fontFamily, "important");
      });
    }
    if (cs?.letterSpacing) {
      [card, title, body, action].forEach((el) => {
        el?.style.setProperty("letter-spacing", cs.letterSpacing, "important");
      });
    }
    if (bodyFontSize) {
      [title, body, action].forEach((el) => {
        el?.style.setProperty("font-size", bodyFontSize, "important");
      });
    }
  }

  function mountOverlay() {
    let overlay = document.getElementById(OVERLAY_ID);
    if (overlay) {
      syncThemeAndTypography();
      lockBackgroundMediaAndElements(overlay);
      return;
    }

    injectStyles();

    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Work in Progress Notice");

    overlay.innerHTML = `
      <div class="wip-card rorabina-glass-popover">
        <div class="wip-title">Coming Soon</div>
        <p class="wip-body"><strong>ʳᵒrabina</strong> is actively updating this page.</p>
        <a class="wip-action" href="index.html">Back to Home</a>
      </div>
    `;

    document.body.appendChild(overlay);
    bindBackgroundInteractionGuard(overlay);
    lockBackgroundMediaAndElements(overlay);
    syncThemeAndTypography();

    if (typeof window.rorabinaDarkMode?.onChange === "function") {
      window.rorabinaDarkMode.onChange(syncThemeAndTypography);
    }

    new MutationObserver(() => {
      syncThemeAndTypography();
      lockBackgroundMediaAndElements(overlay);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-rorabina-theme-resolved"],
    });
  }

  function init() {
    if (!document.body) return;
    if (!findAndHideMarkerBlock()) return;
    mountOverlay();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();