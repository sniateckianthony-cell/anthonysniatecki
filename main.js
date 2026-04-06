(function () {
  var STORAGE_KEY = "as-theme";
  var root = document.documentElement;

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {}
  }

  function applyTheme(theme) {
    if (theme === "dark" || theme === "light") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function resolveInitialTheme() {
    var stored = getStoredTheme();
    if (stored === "dark" || stored === "light") return stored;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  var current = resolveInitialTheme();
  applyTheme(current);

  function syncToggleLabel() {
    var btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    var isDark = root.getAttribute("data-theme") === "dark";
    var en = document.documentElement.getAttribute("lang") === "en";
    btn.setAttribute(
      "aria-label",
      isDark
        ? en
          ? "Switch to light theme"
          : "Activer le thème clair"
        : en
          ? "Switch to dark theme"
          : "Activer le thème sombre"
    );
    btn.setAttribute("title", isDark ? (en ? "Light theme" : "Thème clair") : en ? "Dark theme" : "Thème sombre");
    var sun = btn.querySelector(".icon-sun");
    var moon = btn.querySelector(".icon-moon");
    if (sun) sun.hidden = !isDark;
    if (moon) moon.hidden = isDark;
  }

  syncToggleLabel();

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-theme-toggle]");
    if (!t) return;
    e.preventDefault();
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    setStoredTheme(next);
    syncToggleLabel();
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      if (getStoredTheme()) return;
      applyTheme(e.matches ? "dark" : "light");
      syncToggleLabel();
    });
  }
})();

(function initScrollReveal() {
  var reduce =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function addUnique(arr, el) {
    if (el && arr.indexOf(el) === -1) arr.push(el);
  }

  function collect() {
    var nodes = [];

    document.querySelectorAll("main > .hero").forEach(function (el) {
      addUnique(nodes, el);
    });

    document.querySelectorAll("main > .legal-prose").forEach(function (el) {
      addUnique(nodes, el);
    });

    document.querySelectorAll("main > section").forEach(function (sec) {
      if (sec.querySelector(".timeline")) {
        sec.querySelectorAll(":scope > .section__title").forEach(function (t) {
          addUnique(nodes, t);
        });
        sec.querySelectorAll(".timeline__item").forEach(function (item) {
          addUnique(nodes, item);
        });
      } else {
        addUnique(nodes, sec);
      }
    });

    document.querySelectorAll("main > .card-grid > .card").forEach(function (el) {
      addUnique(nodes, el);
    });

    document.querySelectorAll("footer.site-footer").forEach(function (el) {
      addUnique(nodes, el);
    });

    return nodes;
  }

  var nodes = collect();
  if (!nodes.length) return;

  if (reduce || !("IntersectionObserver" in window)) {
    nodes.forEach(function (el) {
      el.classList.add("scroll-reveal", "is-inview");
    });
    return;
  }

  var cardIndex = 0;

  nodes.forEach(function (el) {
    el.classList.add("scroll-reveal");

    if (el.matches("main > .hero")) {
      el.classList.add("scroll-reveal--hero");
    } else if (el.matches("main > .card-grid > .card")) {
      el.classList.add("scroll-reveal--card");
      el.style.setProperty("--reveal-delay", 0.09 * cardIndex + "s");
      cardIndex += 1;
    } else if (el.classList.contains("section__title")) {
      el.classList.add("scroll-reveal--title");
    } else if (el.matches("footer.site-footer")) {
      el.classList.add("scroll-reveal--footer");
    }
  });

  document.querySelectorAll("main .timeline").forEach(function (timeline) {
    timeline.querySelectorAll(":scope > .timeline__item").forEach(function (item, i) {
      if (nodes.indexOf(item) === -1) return;
      item.classList.add(i % 2 === 0 ? "scroll-reveal--from-left" : "scroll-reveal--from-right");
      item.style.setProperty("--reveal-delay", 0.11 * i + "s");
    });
  });

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-inview");
        observer.unobserve(entry.target);
      });
    },
    { root: null, rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
  );

  nodes.forEach(function (el) {
    observer.observe(el);
  });
})();
