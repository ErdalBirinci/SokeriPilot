(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Sticky nav state */
  var nav = document.querySelector(".nav");
  if (nav) {
    var syncNav = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncNav();
    window.addEventListener("scroll", syncNav, { passive: true });
  }

  /* Reveal on scroll */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealItems.forEach(function (item) {
      item.classList.add("is-in");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* Reading progress */
  var progressBar = document.querySelector(".progress__bar");
  if (progressBar) {
    var syncProgress = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
    };
    syncProgress();
    window.addEventListener("scroll", syncProgress, { passive: true });
    window.addEventListener("resize", syncProgress, { passive: true });
  }

  /* Subtle 3D tilt for the product scenes (pointer devices, motion allowed) */
  if (!reduceMotion.matches && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (scene) {
      var strength = Number(scene.getAttribute("data-tilt")) || 5;
      scene.addEventListener("pointermove", function (event) {
        var rect = scene.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        scene.style.setProperty("--tx", (x * strength).toFixed(2) + "deg");
        scene.style.setProperty("--ty", (-y * strength).toFixed(2) + "deg");
      });
      scene.addEventListener("pointerleave", function () {
        scene.style.removeProperty("--tx");
        scene.style.removeProperty("--ty");
      });
    });
  }

  /* Head-unit overlay: keep the cockpit plane locked to the photo's screen */
  var shotFrame = document.querySelector(".shot__frame");
  if (shotFrame) {
    var syncShotScale = function () {
      var scale = shotFrame.clientWidth / 1392;
      shotFrame.style.setProperty("--shot-scale", scale.toFixed(4));
    };
    syncShotScale();
    window.addEventListener("resize", syncShotScale, { passive: true });
  }


  /* Dismissible release note. The landing page may not use browser storage
     (tools/security-check.mjs), so the dismissal lasts for this visit only. */
  var announce = document.querySelector(".announce");
  if (announce) {
    var announceClose = announce.querySelector(".announce__close");
    if (announceClose) {
      announceClose.addEventListener("click", function () {
        announce.hidden = true;
      });
    }
  }

  /* Mobile section menu */
  var menuButton = document.querySelector(".nav__menu");
  var mobileNav = document.getElementById("nav-mobile");
  var scrim = document.querySelector(".nav__scrim");

  if (menuButton && mobileNav) {
    var setMenu = function (open, returnFocus) {
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
      menuButton.setAttribute("aria-label", open ? "Close sections" : "Open sections");
      mobileNav.hidden = !open;
      if (scrim) scrim.hidden = !open;
      if (open) {
        var first = mobileNav.querySelector("a");
        if (first) first.focus();
      } else if (returnFocus) {
        menuButton.focus();
      }
    };

    menuButton.addEventListener("click", function () {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true", false);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false, false);
      });
    });

    if (scrim) {
      scrim.addEventListener("click", function () {
        setMenu(false, true);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (mobileNav.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false, true);
        return;
      }
      if (event.key !== "Tab") return;
      var focusables = Array.prototype.slice.call(mobileNav.querySelectorAll("a"));
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && !mobileNav.hidden) setMenu(false, false);
    });
  }

  /* Screenshot carousel: counter and buttons on narrow screens */
  var screens = document.getElementById("screens-track");
  var screensBar = document.querySelector(".screens__bar");
  var screensCount = document.querySelector("[data-screens-count]");
  var screensPrev = document.querySelector("[data-screens-prev]");
  var screensNext = document.querySelector("[data-screens-next]");

  if (screens && screensBar && screensCount && screensPrev && screensNext) {
    var slots = Array.prototype.slice.call(screens.querySelectorAll(".phone-slot"));
    var syncScreens = function () {
      var overflow = screens.scrollWidth > screens.clientWidth + 2;
      screensBar.hidden = !overflow || slots.length < 2;
      if (!overflow || !slots.length) return;
      var step = slots[0].getBoundingClientRect().width + 18;
      var index = Math.min(slots.length - 1, Math.max(0, Math.round(screens.scrollLeft / step)));
      screensCount.textContent = (index + 1) + " / " + slots.length;
      screensPrev.disabled = screens.scrollLeft <= 2;
      screensNext.disabled = screens.scrollLeft >= screens.scrollWidth - screens.clientWidth - 2;
    };
    var scheduleScreens = function () {
      window.requestAnimationFrame(syncScreens);
    };
    screens.addEventListener("scroll", scheduleScreens, { passive: true });
    window.addEventListener("resize", scheduleScreens, { passive: true });
    screensPrev.addEventListener("click", function () {
      screens.scrollBy({ left: -screens.clientWidth * 0.82, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    screensNext.addEventListener("click", function () {
      screens.scrollBy({ left: screens.clientWidth * 0.82, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    syncScreens();
  }

  /* Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* In-page anchors: smooth scroll + keyboard focus target */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      var target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start"
      });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });
})();
