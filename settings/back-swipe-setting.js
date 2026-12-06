/**
 * Rorabina Standalone Setting: First back swipe scrolls to top;
 * second back swipe within the exit window attempts exit/close instead of stepping back through prior pages.
 */
(function applyBackToTopThenExit() {
  if (window.location.pathname.startsWith("/app/")) return;

  const GUARD_STATE = { __rorabinaBackGuard: true };
  const EXIT_WINDOW_MS = 2500;
  let armedExitUntil = 0;
  let bypassGuardOnce = false;

  function armGuard() {
    if (!history.state || !history.state.__rorabinaBackGuard) {
      history.pushState(GUARD_STATE, "", window.location.href);
    }
  }

  function triggerAppExit() {
    bypassGuardOnce = true;
    try {
      window.close();
    } catch (_) {}
    // Fallback if browser blocks window.close() on standalone/PWA views
    setTimeout(() => {
      if (!document.hidden) {
        history.back();
      }
    }, 80);
  }

  window.addEventListener("load", armGuard);
  window.addEventListener("pageshow", armGuard);

  window.addEventListener("popstate", function () {
    if (bypassGuardOnce) {
      bypassGuardOnce = false;
      return;
    }

    const now = Date.now();
    const isNearTop = window.scrollY <= 80;

    // Second back within window (or second back when already near top): attempt exit
    if (now <= armedExitUntil) {
      armedExitUntil = 0;
      triggerAppExit();
      return;
    }

    // First back: re-arm guard, scroll to top if not already there, and open exit window
    armGuard();
    if (!isNearTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    armedExitUntil = Date.now() + EXIT_WINDOW_MS;
  });
})();
