// Standalone Setting: Keep looping Embla carousels free of trimSnaps gaps & re-synced after zoom/resize
(function applyEmblaLoopSetting() {
  if (window.location.pathname.startsWith("/app/")) return;

  var syncTimer = null;

  function patchAndReInitEmbla() {
    if (typeof window.rorabinaReInitEmbla === "function") {
      window.rorabinaReInitEmbla();
    }

    document.querySelectorAll(".mbr-embla .embla").forEach(function (emblaRoot) {
      var isLoop = emblaRoot.getAttribute("data-loop") === "true";
      var viewport = emblaRoot.querySelector(".embla__viewport");
      if (!isLoop || !viewport || typeof window.EmblaCarousel !== "function") return;

      var api =
        (typeof window.EmblaCarousel.getInstance === "function" &&
          window.EmblaCarousel.getInstance(viewport)) ||
        viewport.__emblaApi;

      if (api && typeof api.reInit === "function") {
        api.reInit({ containScroll: "" });
      }
    });
  }

  function scheduleSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      window.requestAnimationFrame(patchAndReInitEmbla);
    }, 140);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleSync);
  } else {
    scheduleSync();
  }

  window.addEventListener("load", function () {
    scheduleSync();
    setTimeout(scheduleSync, 400);
  });
  window.addEventListener("resize", scheduleSync);
  window.addEventListener("orientationchange", function () {
    setTimeout(scheduleSync, 150);
  });
})();
