// Standalone Setting: Keep Embla loop slides unsnapped-trimmed & centered on initial load & after zoom/orientation changes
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
        mergedOptions = Object.assign({}, mergedOptions, {
          align: "center",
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

  function syncSingleApi(api, forceJump) {
    if (!api || typeof api.reInit !== "function") return;
    api.reInit({ align: "center", containScroll: "" });
    if (forceJump && typeof api.scrollTo === "function") {
      var targetSnap = typeof api.selectedScrollSnap === "function" ? api.selectedScrollSnap() : 0;
      api.scrollTo(targetSnap, true);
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

  function scheduleSync(delay) {
    var wait = typeof delay === "number" ? delay : 180;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      window.requestAnimationFrame(patchAndReInitEmbla);
    }, wait);
  }

  hookEmblaConstructor();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      scheduleSync(120);
    });
  } else {
    scheduleSync(120);
  }

  window.addEventListener("rorabina:zoom-applied", function () {
    scheduleSync(180);
  });
  window.addEventListener("load", function () {
    scheduleSync(350);
  });
  window.addEventListener("orientationchange", function () {
    setTimeout(function () {
      scheduleSync(240);
    }, 180);
  });
})();
