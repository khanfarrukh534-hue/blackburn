(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = $("#header");
  const hamburger = $("#hamburger");
  const mobileMenu = $("#mobileMenu");
  const setHeaderState = () => header && header.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", setHeaderState, { passive: true });
  setHeaderState();
  const setMenu = (open) => {
    if (!hamburger || !mobileMenu) return;
    hamburger.classList.toggle("is-open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
  };
  hamburger?.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("is-open")));
  mobileMenu?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
      setMenu(false);
    });
  });
  const revealItems = $$("[data-animate]");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach((item) => observer.observe(item));
  }
  const stack = $("#visualStack");
  const visual = stack?.closest(".visual");
  if (stack && visual && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReduced) {
    visual.addEventListener("pointermove", (event) => {
      const rect = visual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      stack.style.transform = `rotateX(${y * -7}deg) rotateY(${x * 9}deg)`;
    }, { passive: true });
    visual.addEventListener("pointerleave", () => {
      stack.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }
  const toast = $("#toast");
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-showing");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("is-showing"), 2600);
  };
  const form = $("#contactForm");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    const originalText = button?.textContent || "Send Message";

    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form)
      });

      const result = await response.json();

      if (result.success) {
        showToast("Message sent successfully. We will contact you soon.");
        form.reset();
      } else {
        showToast("Something went wrong. Please try again.");
      }
    } catch (error) {
      showToast("Network error. Please try again.");
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = originalText;
      }
    }
  });
})();
