/**
 * Rorabina Standalone Setting: Preserve & Restore Last Visited Page in PWA Standalone Mode
 */
(function managePwaState() {
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone;
  if (!isStandalone) return;

  const isIndex = (p) =>
    !p || p === "/" || p.endsWith("/index.html") || p.endsWith("index.html");

  const savePage = () => {
    const p = window.location.pathname;
    if (isIndex(p)) {
      localStorage.removeItem("pwa_last_page");
    } else if (p) {
      localStorage.setItem("pwa_last_page", p);
    }
  };

  const restorePage = () => {
    const cur = window.location.pathname;
    const last = localStorage.getItem("pwa_last_page");
    if (isIndex(cur) && last && !isIndex(last)) {
      window.location.replace(last);
    }
  };

  savePage();
  restorePage();

  document.addEventListener("DOMContentLoaded", () => {
    document
      .querySelectorAll(
        'a[href="/"], a[href$="index.html"], .navbar-brand, a.nav-link[href*="index"]'
      )
      .forEach((el) => {
        el.addEventListener("click", () => localStorage.removeItem("pwa_last_page"));
      });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      restorePage();
    } else {
      savePage();
    }
  });

  window.addEventListener("pageshow", restorePage);
})();