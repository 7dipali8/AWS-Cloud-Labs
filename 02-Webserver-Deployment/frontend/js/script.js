/* ==========================================================================
   CLOUDFORGE — Frontend Interactions
   Handles mobile nav, header state, scroll spy, reveal animations,
   and graceful fallback text for SVG brand logos.
   ========================================================================== */

(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = document.querySelectorAll(".primary-nav .nav-link[href^='#']");
  const sections = document.querySelectorAll("main section[id]");

  /* 1. Sticky header background adjustment on scroll */
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 16);
  }
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  /* 2. Mobile navigation menu toggle */
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = primaryNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && primaryNav.classList.contains("open")) {
        primaryNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* 3. Active navigation link tracking while scrolling */
  if ("IntersectionObserver" in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach(function (link) {
            const matches = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (sec) {
      spyObserver.observe(sec);
    });
  }

  /* 4. Subtle scroll reveal animations */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* 5. Graceful fallback text if a brand logo asset fails to load */
  const fallbackImages = document.querySelectorAll("img[data-fallback]");
  fallbackImages.forEach(function (img) {
    img.addEventListener("error", function () {
      const label = img.getAttribute("data-fallback") || img.getAttribute("alt") || "Logo";
      const badge = document.createElement("span");
      badge.className = "logo-fallback";
      badge.textContent = label;
      badge.setAttribute("role", "img");
      badge.setAttribute("aria-label", img.getAttribute("alt") || label);
      img.replaceWith(badge);
    });
  });
})();
