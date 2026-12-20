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
    return (
      root.dataset.theme === "dark" ||
      body.dataset.theme === "dark" ||
      body.classList.contains("dark-mode") ||
      root.classList.contains("dark-mode") ||
      getComputedStyle(body).backgroundColor === "rgb(0, 0, 0)"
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
        z-index: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: transparent;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        pointer-events: none;
      }

      #${OVERLAY_ID} .wip-card {
        width: min(440px, 100%);
        padding: 32px 28px;
        border-radius: 16px;
        text-align: center;
        pointer-events: auto;
        background: #f7f7f7;
        color: #111827;
        border: 1px solid rgba(15, 23, 42, 0.12);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.22);
      }

      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card {
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
      }

      #${OVERLAY_ID} .wip-card h2 {
        margin: 0 0 10px;
        font-size: 1.5rem;
        line-height: 1.25;
      }

      #${OVERLAY_ID} .wip-card p {
        margin: 0 0 22px;
        font-size: 1rem;
        line-height: 1.55;
        opacity: 0.92;
      }

      #${OVERLAY_ID} .wip-card a {
        display: inline-block;
        padding: 10px 18px;
        border-radius: 8px;
        text-decoration: none;
        font-weight: 600;
        color: #086784;
        border: 1px solid currentColor;
      }

      #${OVERLAY_ID}[data-wip-theme="dark"] .wip-card a {
        color: #ffa600;
      }
    `;
    document.head.appendChild(style);
  }

  function syncTheme() {
    const overlay = document.getElementById(OVERLAY_ID);
    if (!overlay) return;
    overlay.dataset.wipTheme = isDarkTheme() ? "dark" : "light";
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

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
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