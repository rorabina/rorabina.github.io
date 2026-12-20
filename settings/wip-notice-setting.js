(() => {
  const MARKER = "NULL4";
  const STYLE_ID = "rorabina-wip-notice-style";
  const OVERLAY_ID = "rorabina-wip-overlay";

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
    const body = document.body;
    const resolved = root.getAttribute("data-rorabina-theme-resolved");
    if (resolved === "dark") return true;
    if (resolved === "light") return false;
    return (
      root.classList.contains("rorabina-dark-active") ||
      root.dataset.theme === "dark" ||
      body.dataset.theme === "dark" ||
      body.classList.contains("dark-mode") ||
      root.classList.contains("dark-mode")
    );
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        z-index: 1020;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: transparent;
        backdrop-filter: blur(12px) saturate(135%);
        -webkit-backdrop-filter: blur(12px) saturate(135%);
        pointer-events: none;
      }

      #${OVERLAY_ID} .wip-card {
        width: min(440px, 100%);
        padding: 28px 24px;
        border-radius: 8px;
        text-align: center;
        pointer-events: auto;
        font-family: var(--rorabina-nav-font, inherit);
        background: rgba(247, 247, 247, 0.78);
        color: #111827;
        border: 1px solid rgba(15, 23, 42, 0.18);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18);
        backdrop-filter: blur(16px) saturate(145%);
        -webkit-backdrop-filter: blur(16px) saturate(145%);
      }

      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card {
        background: rgba(15, 23, 42, 0.82);
        color: #edefeb;
        border: 1px solid rgba(255, 255, 255, 0.24);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
      }

      #${OVERLAY_ID} .wip-card h2 {
        margin: 0 0 10px;
        font-family: var(--rorabina-nav-font, inherit);
        font-size: calc(var(--rorabina-nav-font-size, 1rem) * 1.45);
        font-weight: 700;
        letter-spacing: var(--rorabina-nav-letter-spacing, inherit);
        line-height: 1.25;
      }

      #${OVERLAY_ID} .wip-card p {
        margin: 0 0 20px;
        font-family: var(--rorabina-nav-font, inherit);
        font-size: var(--rorabina-nav-font-size, 1rem);
        letter-spacing: var(--rorabina-nav-letter-spacing, inherit);
        line-height: 1.55;
        opacity: 0.94;
      }

      #${OVERLAY_ID} .wip-card a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px 16px;
        border-radius: 8px;
        text-decoration: none;
        font-family: var(--rorabina-nav-font, inherit);
        font-size: var(--rorabina-nav-font-size, 0.95rem);
        font-weight: 600;
        letter-spacing: var(--rorabina-nav-letter-spacing, inherit);
        color: #086784;
        background: rgba(255, 255, 255, 0.35);
        border: 1px solid rgba(8, 103, 132, 0.45);
        transition: background-color 120ms ease, border-color 120ms ease;
      }

      #${OVERLAY_ID} .wip-card a:hover,
      #${OVERLAY_ID} .wip-card a:focus-visible {
        background: rgba(8, 103, 132, 0.12);
        border-color: #086784;
      }

      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card a {
        color: #ffa600;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 166, 0, 0.55);
      }

      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card a:hover,
      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card a:focus-visible {
        background: rgba(255, 166, 0, 0.14);
        border-color: #ffa600;
      }
    `;
    document.head.appendChild(style);
  }

  function syncTheme() {
    const overlay = document.getElementById(OVERLAY_ID);
    if (!overlay) return;
    overlay.dataset.wipTheme = isDarkTheme() ? "dark" : "light";
    window.rorabinaGlassNavTypography?.syncAllNavTypography?.();
  }

  function mountOverlay() {
    if (document.getElementById(OVERLAY_ID)) {
      syncTheme();
      return;
    }

    injectStyles();

    const overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "false");
    overlay.setAttribute("aria-label", "Work in Progress Notice");

    overlay.innerHTML = `
      <div class="wip-card">
        <h2>Coming Soon</h2>
        <p><strong>ʳᵒrabina</strong> <em>is actively updating this page.</em></p>
        <a href="index.html">Back to Home</a>
      </div>
    `;

    document.body.appendChild(overlay);
    syncTheme();

    if (typeof window.rorabinaDarkMode?.onChange === "function") {
      window.rorabinaDarkMode.onChange(syncTheme);
    }

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-rorabina-theme-resolved"],
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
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