/**
 * Rorabina Standalone Setting: First back/history navigation scrolls to top;
 * second back within a short window (or when already near top) lets exit proceed.
 */
(function applyBackToTopThenExit() {
  if (window.location.pathname.startsWith("/app/")) return;

  const GUARD_STATE = { __rorabinaBackGuard: true };
  const EXIT_WINDOW_MS = 2500;
  let armedExitUntil = 0;
  let allowingExit = false;

  function armGuard() {
    if (!history.state || !history.state.__rorabinaBackGuard) {
      history.pushState(GUARD_STATE, "", window.location.href);
    }
  }

  window.addEventListener("load", armGuard);
  window.addEventListener("pageshow", armGuard);

  window.addEventListener("popstate", function () {
    if (allowingExit) return;

    const now = Date.now();
    const isNearTop = window.scrollY <= 80;

    if (!isNearTop && now > armedExitUntil) {
      armGuard();
      window.scrollTo({ top: 0, behavior: "smooth" });
      armedExitUntil = Date.now() + EXIT_WINDOW_MS;
      return;
    }

    if (isNearTop && now > armedExitUntil) {
      armGuard();
      armedExitUntil = Date.now() + EXIT_WINDOW_MS;
      return;
    }

    allowingExit = true;
    history.back();
  });
})();
