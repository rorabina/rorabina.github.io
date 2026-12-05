(function () {
  var defaultOptions = {
    align: "center",
    draggable: false,
    skipSnaps: true,
    loop: false,
    autoPlay: false,
    autoPlayInterval: 5
  };

  var instances = [];
  var isBuilderMutation = false;
  var hasJQuery = typeof window.jQuery === "function";
  var $ = hasJQuery ? window.jQuery : null;
  var isBuilder = $
    ? $("html").hasClass("is-builder")
    : document.querySelector("html").classList.contains("is-builder");

  function parseAttrValue(val) {
    return val === "true" ? true : val;
  }

  function readDataAttributes(el) {
    var opts = {};
    if (!el || !el.attributes) return opts;
    Array.prototype.forEach.call(el.attributes, function (attr) {
      if (/^data-/.test(attr.name)) {
        var key = attr.name.slice(5).replace(/-(.)/g, function (_, chr) {
          return chr.toUpperCase();
        });
        opts[key] = parseAttrValue(attr.value);
      }
    });
    return opts;
  }

  function normalizeOptions(rawAttrs, baseDefaults) {
    var normalized = {};
    for (var key in baseDefaults) {
      if (Object.prototype.hasOwnProperty.call(baseDefaults, key) && !rawAttrs[key]) {
        normalized[key] = false;
      }
    }
    var merged = Object.assign({}, rawAttrs, normalized);
    // When loop is enabled, avoid trimming snaps at wrap boundaries
    if (merged.loop) {
      merged.containScroll = "";
    }
    return merged;
  }

  function updateNavButtons(prevBtn, nextBtn, emblaApi) {
    return function () {
      if (!prevBtn || !nextBtn || !emblaApi) return;
      if (emblaApi.canScrollPrev()) {
        prevBtn.removeAttribute("disabled");
      } else {
        prevBtn.setAttribute("disabled", "disabled");
      }
      if (emblaApi.canScrollNext()) {
        nextBtn.removeAttribute("disabled");
      } else {
        nextBtn.setAttribute("disabled", "disabled");
      }
    };
  }

  function startAutoPlay(carouselId, enabled, intervalSec) {
    var sec = typeof intervalSec === "undefined" ? 0 : intervalSec;
    var idx = instances.findIndex(function (item) {
      return item.carouselId === carouselId;
    });
    if (idx === -1 || !enabled || instances[idx].intervalId) return;

    instances[idx].intervalId = setInterval(function () {
      if (document.hidden) return;
      var currentIdx = instances.findIndex(function (item) {
        return item.carouselId === carouselId;
      });
      if (currentIdx === -1) return;
      var api = instances[currentIdx].embla;
      if (!api) return;
      if (api.scrollProgress() !== 1) {
        api.scrollNext();
      } else {
        api.scrollTo(0);
      }
    }, 1000 * sec);
  }

  function initEmblaBlock(sectionEl, options) {
    return new Promise(function (resolve, reject) {
      if (typeof window.EmblaCarousel !== "function") {
        reject(new Error("EmblaCarousel is not loaded"));
        return;
      }
      var emblaRoot = sectionEl.querySelector(".embla");
      if (!emblaRoot) {
        reject(new Error("Missing .embla element"));
        return;
      }
      var carouselId = sectionEl.getAttribute("id");
      var viewport = emblaRoot.querySelector(".embla__viewport");
      var prevBtn = emblaRoot.querySelector(".embla__button--prev");
      var nextBtn = emblaRoot.querySelector(".embla__button--next");

      var existingIndex = instances.findIndex(function (item) {
        return item.carouselId === carouselId;
      });

      if (existingIndex === -1 && viewport) {
        var api = window.EmblaCarousel(viewport, options);
        var syncButtons = updateNavButtons(prevBtn, nextBtn, api);
        if (prevBtn) prevBtn.addEventListener("click", api.scrollPrev, false);
        if (nextBtn) nextBtn.addEventListener("click", api.scrollNext, false);
        api.on("select", syncButtons);
        api.on("init", syncButtons);
        instances.push({
          carouselId: carouselId,
          sectionEl: sectionEl,
          emblaRoot: emblaRoot,
          options: options,
          embla: api,
          intervalId: null
        });
        resolve(api);
      } else if (existingIndex !== -1) {
        resolve(instances[existingIndex].embla);
      }
    });
  }

  function destroyEmblaBlock(carouselId) {
    var idx = instances.findIndex(function (item) {
      return item.carouselId === carouselId;
    });
    if (idx === -1) return;
    if (instances[idx].embla && typeof instances[idx].embla.destroy === "function") {
      instances[idx].embla.destroy();
    }
    if (instances[idx].intervalId) {
      clearInterval(instances[idx].intervalId);
    }
    instances.splice(idx, 1);
  }

  function reInitAllEmbla(nextOptions) {
    instances.forEach(function (entry) {
      if (!entry.embla || typeof entry.embla.reInit !== "function") return;
      var updatedOpts = nextOptions || entry.options || {};
      if (updatedOpts.loop) {
        updatedOpts = Object.assign({}, updatedOpts, { containScroll: "" });
      }
      entry.options = updatedOpts;
      entry.embla.reInit(updatedOpts);
    });
  }

  window.rorabinaReInitEmbla = reInitAllEmbla;

  if (isBuilder && $) {
    $(document)
      .on("add.cards", function (e) {
        if (!$(e.target).hasClass("mbr-embla") || isBuilderMutation) {
          return Promise.resolve();
        }
        var carouselId = e.target.getAttribute("id");
        destroyEmblaBlock(carouselId);
        var attrs = readDataAttributes(e.target.querySelector(".embla"));
        var opts = normalizeOptions(attrs, defaultOptions);
        opts.draggable = false;
        return initEmblaBlock(e.target, opts).then(function (api) {
          api.reInit(opts);
          startAutoPlay(carouselId, opts.autoPlay, opts.autoPlayInterval);
          isBuilderMutation = true;
          setTimeout(function () {
            isBuilderMutation = false;
          }, 0);
        });
      })
      .on("delete.cards", function (e) {
        destroyEmblaBlock(e.target.getAttribute("id"));
      })
      .on("changeParameter.cards", function (e, paramName, paramValue) {
        if (!$(e.target).hasClass("mbr-embla")) return;
        var carouselId = e.target.getAttribute("id");
        var attrs = readDataAttributes(e.target.querySelector(".embla"));
        var opts = normalizeOptions(attrs, defaultOptions);
        switch (paramName) {
          case "loop":
            defaultOptions.loop = Boolean(paramValue);
            break;
          case "autoplay":
            defaultOptions.autoPlay = paramValue;
            break;
          case "interval":
            defaultOptions.autoPlayInterval = +paramValue;
            break;
        }
        destroyEmblaBlock(carouselId);
        opts.draggable = false;
        initEmblaBlock(e.target, opts);
        startAutoPlay(carouselId, opts.autoPlay, opts.autoPlayInterval);
      });
  } else if (typeof window.initCarouseMultiplePlugin === "undefined") {
    window.initCarouseMultiplePlugin = true;
    document.querySelectorAll(".mbr-embla").forEach(function (sectionEl) {
      var carouselId = sectionEl.getAttribute("id");
      var attrs = readDataAttributes(sectionEl.querySelector(".embla"));
      var opts = normalizeOptions(attrs, defaultOptions);
      initEmblaBlock(sectionEl, opts).then(function () {
        startAutoPlay(carouselId, opts.autoPlay, +opts.autoPlayInterval);
      });
    });

    var reInitTimer = null;
    var scheduleReInit = function () {
      clearTimeout(reInitTimer);
      reInitTimer = setTimeout(function () {
        window.requestAnimationFrame(function () {
          reInitAllEmbla();
        });
      }, 120);
    };

    window.addEventListener("load", scheduleReInit);
    window.addEventListener("resize", scheduleReInit);
    window.addEventListener("orientationchange", scheduleReInit);
  }
})();
