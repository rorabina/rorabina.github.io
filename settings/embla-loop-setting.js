// Standalone Setting: Capture Embla instances, clear trimSnaps on loop carousels & re-sync after zoom/resize
(function applyEmblaLoopSetting() {
  if (window.location.pathname.startsWith("/app/")) return;

  var syncTimer = null;
  var capturedApis = [];

  function hookEmblaConstructor() {
    if (typeof window.EmblaCarousel !== "function" || window.EmblaCarousel.__rorabinaHooked) {
      return;
    }

    var OriginalEmbla = window.EmblaCarousel;

    function WrappedEmblaCarousel(root, options, plugins) {
      var mergedOptions = options;
      if (mergedOptions && mergedOptions.loop) {
        mergedOptions = Object.assign({}, mergedOptions, { containScroll: "" });
      }
      var api = OriginalEmbla.call(this, root, mergedOptions, plugins);
      if (api && capturedApis.indexOf(api) === -1) {
        capturedApis.push(api);
      }
      if (root) {
        root.__rorabinaEmbla = api;
      }
      return api;
    }

    WrappedEmblaCarousel.__rorabinaHooked = true;
    for (var prop in OriginalEmbla) {
      if (Object.prototype.hasOwnProperty.call(OriginalEmbla, prop)) {
        WrappedEmblaCarousel[prop] = OriginalEmbla[prop];
      }
    }
    WrappedEmblaCarousel.prototype = OriginalEmbla.prototype;
    window.EmblaCarousel = WrappedEmblaCarousel;
  }

  function syncSingleApi(api) {
    if (!api || typeof api.reInit !== "function") return;
    api.reInit({ containScroll: "" });
    if (typeof api.selectedScrollSnap === "function" && typeof api.scrollTo === "function") {
      api.scrollTo(api.selectedScrollSnap(), true);
    }
  }

  function patchAndReInitEmbla() {
    hookEmblaConstructor();

    if (typeof window.rorabinaReInitEmbla === "function") {
      window.rorabinaReInitEmbla();
    }

    capturedApis.forEach(function (api) {
      syncSingleApi(api);
    });

    document.querySelectorAll(".mbr-embla .embla").forEach(function (emblaRoot) {
      var isLoop = emblaRoot.getAttribute("data-loop") === "true";
      var viewport = emblaRoot.querySelector(".embla__viewport");
      if (!isLoop) return;

      var api =
        emblaRoot.__rorabinaEmbla ||
        (viewport && viewport.__rorabinaEmbla) ||
        (viewport &&
          typeof window.EmblaCarousel === "function" &&
          typeof window.EmblaCarousel.getInstance === "function" &&
          window.EmblaCarousel.getInstance(viewport)) ||
        (viewport && viewport.__emblaApi);

      syncSingleApi(api);
    });
  }

  function scheduleSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      window.requestAnimationFrame(patchAndReInitEmbla);
    }, 160);
  }

  hookEmblaConstructor();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleSync);
  } else {
    scheduleSync();
  }

  window.addEventListener("rorabina:zoom-applied", scheduleSync);
  window.addEventListener("load", function () {
    scheduleSync();
    setTimeout(scheduleSync, 450);
  });
  window.addEventListener("resize", scheduleSync);
  window.addEventListener("orientationchange", function () {
    setTimeout(scheduleSync, 180);
  });
})();
