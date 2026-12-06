/**
 * Rorabina Standalone Setting: Split Top & Bottom Glass Navigation Bars
 * Builds frosted-glass top and bottom split navigation bars and positions the offline dropdown safely.
 */
(function initGlassNavSetting() {
  const TOP_BAR_ID = "split-top-nav-bar";
  const BOTTOM_BAR_ID = "split-bottom-nav-bar";
  const STYLE_ID = "rorabina-glass-nav-styles";

  if (window.location.pathname.startsWith("/app/")) return;

  function ensureGlassStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .split-nav-bar {
        position: fixed;
        left: 12px;
        right: 12px;
        z-index: 1040;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 14px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(14px) saturate(150%);
        -webkit-backdrop-filter: blur(14px) saturate(150%);
        border: 1px solid rgba(255, 255, 255, 0.28);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16);
        box-sizing: border-box;
      }
      #${TOP_BAR_ID} {
        top: calc(10px + env(safe-area-inset-top, 0px));
      }
      #${BOTTOM_BAR_ID} {
        bottom: calc(10px + env(safe-area-inset-bottom, 0px));
        justify-content: center;
      }
      .split-nav-group {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .split-download-wrapper {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .split-download-dropdown {
        display: none;
        position: absolute !important;
        top: calc(100% + 12px) !important;
        right: 0 !important;
        left: auto !important;
        width: min(300px, calc(100vw - 24px)) !important;
        min-width: 0 !important;
        max-width: calc(100vw - 24px) !important;
        padding: 12px 14px;
        border-radius: 16px;
        background: rgba(24, 24, 28, 0.88);
        backdrop-filter: blur(16px) saturate(150%);
        -webkit-backdrop-filter: blur(16px) saturate(150%);
        border: 1px solid rgba(255, 255, 255, 0.22);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
        color: #ffffff;
        box-sizing: border-box !important;
        z-index: 1060;
      }
      .split-download-wrapper.is-open .split-download-dropdown {
        display: block;
      }
      @media (max-width: 768px) {
        .split-nav-bar {
          left: 8px;
          right: 8px;
          padding: 6px 10px;
          gap: 8px;
        }
        .split-download-dropdown {
          width: min(280px, calc(100vw - 24px)) !important;
          max-width: calc(100vw - 24px) !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function positionDropdownBelowTopBar(wrapperEl, dropdownEl) {
    const topBar = document.getElementById(TOP_BAR_ID);
    if (!topBar || !wrapperEl || !dropdownEl) return;
    const zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom || "1") || 1;
    const topBarRect = topBar.getBoundingClientRect();
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const offsetPx = Math.round((topBarRect.bottom - wrapperRect.top) / zoom) + 10;
    if (offsetPx > 0) {
      dropdownEl.style.setProperty("top", `${offsetPx}px`, "important");
    }
    dropdownEl.style.setProperty("transform", "none", "important");
    requestAnimationFrame(() => {
      const rect = dropdownEl.getBoundingClientRect();
      const minLeftMargin = 12;
      if (rect.left < minLeftMargin) {
        const shiftRightPx = Math.round((minLeftMargin - rect.left) / zoom);
        dropdownEl.style.setProperty("transform", `translateX(${shiftRightPx}px)`, "important");
      }
    });
  }

  function buildSplitBars() {
    ensureGlassStyles();

    const existingNav = document.querySelector("nav.navbar, header nav, .navbar");
    let topBar = document.getElementById(TOP_BAR_ID);
    if (!topBar) {
      topBar = document.createElement("div");
      topBar.id = TOP_BAR_ID;
      topBar.className = "split-nav-bar";

      const leftGroup = document.createElement("div");
      leftGroup.className = "split-nav-group";

      const rightGroup = document.createElement("div");
      rightGroup.className = "split-nav-group";

      if (existingNav) {
        const brand = existingNav.querySelector(".navbar-brand, a[href='/'], a[href$='index.html']");
        if (brand) {
          leftGroup.appendChild(brand.cloneNode(true));
        }
        const links = Array.from(existingNav.querySelectorAll("a.nav-link, .nav-item a"))
          .filter((a) => !a.closest(".split-nav-bar"))
          .slice(0, 3);
        links.forEach((link) => {
          const clone = link.cloneNode(true);
          clone.classList.add("btn", "btn-sm");
          rightGroup.appendChild(clone);
        });
      }

      const downloadWrapper = document.createElement("div");
      downloadWrapper.id = "split-download-wrapper";
      downloadWrapper.className = "split-download-wrapper";

      const toggleBtn = document.createElement("button");
      toggleBtn.id = "split-download-toggle-btn";
      toggleBtn.type = "button";
      toggleBtn.className = "btn btn-sm btn-primary";
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.textContent = "Offline";

      const dropdown = document.createElement("div");
      dropdown.id = "split-download-dropdown";
      dropdown.className = "split-download-dropdown";

      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !downloadWrapper.classList.contains("is-open");
        downloadWrapper.classList.toggle("is-open", willOpen);
        toggleBtn.setAttribute("aria-expanded", String(willOpen));
        if (willOpen) {
          positionDropdownBelowTopBar(downloadWrapper, dropdown);
          window.rorabinaOfflineDialog?.bindHost?.();
          window.rorabinaOfflineDialog?.onOpen?.();
        }
      });

      downloadWrapper.appendChild(toggleBtn);
      downloadWrapper.appendChild(dropdown);
      rightGroup.appendChild(downloadWrapper);

      topBar.appendChild(leftGroup);
      topBar.appendChild(rightGroup);
      document.body.appendChild(topBar);
    }

    let bottomBar = document.getElementById(BOTTOM_BAR_ID);
    if (!bottomBar) {
      bottomBar = document.createElement("div");
      bottomBar.id = BOTTOM_BAR_ID;
      bottomBar.className = "split-nav-bar";

      const bottomGroup = document.createElement("div");
      bottomGroup.className = "split-nav-group";

      const extraLinks = Array.from(document.querySelectorAll("nav.navbar a.nav-link, .navbar a.nav-link"))
        .filter((a) => !a.closest(".split-nav-bar"))
        .slice(3, 6);
      extraLinks.forEach((link) => {
        const clone = link.cloneNode(true);
        clone.classList.add("btn", "btn-sm");
        bottomGroup.appendChild(clone);
      });

      bottomBar.appendChild(bottomGroup);
      document.body.appendChild(bottomBar);
    }

    const wrapper = document.getElementById("split-download-wrapper");
    const dropdown = document.getElementById("split-download-dropdown");
    if (wrapper && dropdown && wrapper.classList.contains("is-open")) {
      positionDropdownBelowTopBar(wrapper, dropdown);
    }
  }

  function init() {
    buildSplitBars();
    window.addEventListener("resize", () => {
      const wrapper = document.getElementById("split-download-wrapper");
      const dropdown = document.getElementById("split-download-dropdown");
      if (wrapper && dropdown && wrapper.classList.contains("is-open")) {
        positionDropdownBelowTopBar(wrapper, dropdown);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();