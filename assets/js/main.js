/* ProCraft — shared interactions */
(function () {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  root.classList.add("reveal-ready");

  /* ---------- sticky header state ---------- */
  const header = doc.querySelector("[data-header]");
  if (header) {
    const setHeaderState = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    setHeaderState();
    window.addEventListener("scroll", setHeaderState, { passive: true });
  }

  /* ---------- mobile navigation ---------- */
  const nav = doc.getElementById("site-nav");
  const navToggle = doc.querySelector(".nav-toggle");

  if (nav && navToggle) {
    const closeNav = function (restoreFocus) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "打开菜单");
      doc.body.classList.remove("menu-open");
      if (restoreFocus) {
        navToggle.focus();
      }
    };

    const openNav = function () {
      nav.classList.add("is-open");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "关闭菜单");
      doc.body.classList.add("menu-open");
    };

    navToggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) {
        closeNav(false);
      } else {
        openNav();
      }
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (nav.classList.contains("is-open")) {
          closeNav(false);
        }
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav(true);
      }
    });

    doc.addEventListener("click", function (event) {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNav(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
        closeNav(false);
      }
    });
  }

  /* ---------- scroll reveals ---------- */
  const revealItems = Array.prototype.slice.call(
    doc.querySelectorAll(".reveal")
  );

  if (!revealItems.length) {
    // nothing to do
  } else if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = Array.prototype.slice.call(doc.querySelectorAll(".faq-item"));

  const setFaqState = function (item, open) {
    const button = item.querySelector(".faq-q");
    const panel = item.querySelector(".faq-panel");
    if (!button || !panel) return;

    item.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));

    if (open) {
      panel.removeAttribute("inert");
    } else {
      panel.setAttribute("inert", "");
    }
  };

  faqItems.forEach(function (item) {
    const button = item.querySelector(".faq-q");
    if (!button) return;

    setFaqState(item, false);

    button.addEventListener("click", function () {
      const willOpen = !item.classList.contains("open");

      faqItems.forEach(function (other) {
        if (other !== item) {
          setFaqState(other, false);
        }
      });

      setFaqState(item, willOpen);
    });
  });

  /* ---------- lazy speedpaint animation ---------- */
  const speedpaint = doc.getElementById("speedpaint");
  if (speedpaint) {
    const animSrc = speedpaint.getAttribute("data-anim-src");
    if (animSrc && !reduceMotion && "IntersectionObserver" in window) {
      const startAnimation = function () {
        speedpaint.src = animSrc;
        speedpaint.removeAttribute("data-anim-src");
      };

      const animObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              startAnimation();
              animObserver.disconnect();
            }
          });
        },
        { rootMargin: "240px 0px", threshold: 0.01 }
      );

      animObserver.observe(speedpaint);
    }
  }

})();
