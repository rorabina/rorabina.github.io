// Standalone Setting: Keep Embla loop slides unsnapped-trimmed & centered after zoom/orientation changes
(function applyEmblaLoopSetting() {
  if (window.location.pathname.startsWith("/app/")) return;

  var syncTimer = null;
  var settleTimer = null;
  var capturedApis = [];

  function hookEmblaConstructor() {
    if (typeof window.EmblaCarousel !== "function" || window.EmblaCarousel.__rorabinaHooked) {
      return;
    }

    var OriginalEmbla = window.EmblaCarousel;

    function WrappedEmblaCarousel(root, options, plugins) {
      var mergedOptions = options;
      if (mergedOptions && mergedOptions.loop) {
        mergedOptions = Object.assign({}, mergedOptions, {
          align: mergedOptions.align || "center",
          containScroll: ""
        });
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
    api.reInit({ align: "center", containScroll: "" });
    if (typeof api.selectedScrollSnap === "function" && typeof api.scrollTo === "function") {
      api.scrollTo(api.selectedScrollSnap(), true);
    }
  }

  function patchAndReInitEmbla() {
    hookEmblaConstructor();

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
        (viewport && viewport.__emblaApi);

      syncSingleApi(api);
    });
  }

  function scheduleSync() {
    clearTimeout(syncTimer);
    clearTimeout(settleTimer);
    syncTimer = setTimeout(function () {
      window.requestAnimationFrame(function () {
        patchAndReInitEmbla();
        settleTimer = setTimeout(patchAndReInitEmbla, 250);
      });
    }, 150);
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
  window.addEventListener("orientationchange", function () {
    setTimeout(scheduleSync, 220);
  });
})();
