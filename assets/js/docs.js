/* ProCraft — documentation interactions */
(function () {
  "use strict";

  const doc = document;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- mobile table of contents ---------- */
  const toc = doc.querySelector("[data-toc]");
  const tocToggle = doc.querySelector(".toc-toggle");
  const tocLinks = Array.prototype.slice.call(
    doc.querySelectorAll(".toc-nav a")
  );

  if (toc && tocToggle) {
    tocToggle.addEventListener("click", function () {
      const open = toc.classList.toggle("is-open");
      tocToggle.setAttribute("aria-expanded", String(open));
    });

    tocLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 1060 && toc.classList.contains("is-open")) {
          toc.classList.remove("is-open");
          tocToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ---------- reading progress + scroll spy ---------- */
  const article = doc.querySelector(".docs-article");
  const bar = doc.querySelector("[data-read-bar]");
  const sections = Array.prototype.slice.call(
    doc.querySelectorAll(".doc-section")
  );

  let ticking = false;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function updateReading() {
    ticking = false;

    if (bar && article) {
      const rect = article.getBoundingClientRect();
      const articleTop = rect.top + window.scrollY;
      const usable = Math.max(article.offsetHeight - window.innerHeight * 0.55, 1);
      const progress = clamp((window.scrollY - articleTop + 120) / usable, 0, 1);
      bar.style.width = (progress * 100).toFixed(2) + "%";
    }

    if (!sections.length || !tocLinks.length) return;

    const marker = window.scrollY + (window.innerHeight * 0.22);
    let activeId = sections[0].id;

    sections.forEach(function (section) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) {
        activeId = section.id;
      }
    });

    if (
      window.innerHeight + window.scrollY >=
      doc.documentElement.scrollHeight - 24
    ) {
      activeId = sections[sections.length - 1].id;
    }

    tocLinks.forEach(function (link) {
      const isActive = link.getAttribute("href") === "#" + activeId;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function requestReadingUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateReading);
    }
  }

  window.addEventListener("scroll", requestReadingUpdate, { passive: true });
  window.addEventListener("resize", requestReadingUpdate);
  updateReading();

  /* ---------- back to top ---------- */
  const toTop = doc.querySelector("[data-to-top]");

  if (toTop) {
    const setToTopState = function () {
      toTop.classList.toggle("is-visible", window.scrollY > 700);
    };

    setToTopState();
    window.addEventListener("scroll", setToTopState, { passive: true });

    toTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    });
  }

  /* ---------- figure lightbox ---------- */
  const lightbox = doc.getElementById("lightbox");
  const lightboxImg = doc.getElementById("lightbox-img");
  const lightboxClose = doc.querySelector("[data-lightbox-close]");

  if (lightbox && lightboxImg && typeof lightbox.showModal === "function") {
    let previousOverflow = "";

    doc.querySelectorAll("[data-zoom]").forEach(function (button) {
      button.addEventListener("click", function () {
        const source = button.querySelector("img");
        if (!source) return;

        lightboxImg.src = source.currentSrc || source.src;
        lightboxImg.alt = source.alt || "";
        previousOverflow = doc.body.style.overflow;
        doc.body.style.overflow = "hidden";
        lightbox.showModal();
      });
    });

    const closeLightbox = function () {
      if (lightbox.open) {
        lightbox.close();
      }
    };

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener("close", function () {
      doc.body.style.overflow = previousOverflow;
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = "";
    });
  }
})();
