(function () {
  "use strict";

  if (typeof CONFIG === "undefined") {
    console.error("CONFIG not found. Load config.js before app.js.");
    return;
  }

  const cfg = CONFIG;

  /* ---------- Theme from config ---------- */
  function applyTheme() {
    const c = cfg.colors || {};
    const root = document.documentElement;
    if (c.background) root.style.setProperty("--bg", c.background);
    if (c.card) root.style.setProperty("--card", c.card);
    if (c.text) root.style.setProperty("--text", c.text);
    if (c.muted) root.style.setProperty("--muted", c.muted);
    if (c.border) root.style.setProperty("--border", c.border);
    if (c.accent) root.style.setProperty("--accent", c.accent);
  }

  /* ---------- WhatsApp URL ---------- */
  function getWhatsAppUrl() {
    const number = String(cfg.whatsapp || "").replace(/\D/g, "");
    const message = encodeURIComponent(cfg.whatsappMessage || "");
    return `https://wa.me/${number}${message ? `?text=${message}` : ""}`;
  }

  function bindWhatsAppLinks() {
    const url = getWhatsAppUrl();
    document.querySelectorAll("[data-whatsapp]").forEach((el) => {
      el.href = url;
    });
  }

  /* ---------- Helpers ---------- */
  function createButton({ label, href, variant = "primary", whatsapp = false }) {
    const a = document.createElement("a");
    a.className = `btn btn--${variant === "whatsapp" ? "whatsapp" : variant === "outline" ? "outline" : "primary"}`;
    a.textContent = label;
    if (whatsapp) {
      a.setAttribute("data-whatsapp", "");
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    } else {
      a.href = href || "#";
    }
    return a;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  }

  function setImage(id, src, alt) {
    const el = document.getElementById(id);
    if (!el) return;
    if (src) el.src = src;
    if (alt != null) el.alt = alt;
  }

  /* ---------- Meta & document ---------- */
  function initMeta() {
    document.title = cfg.websiteName || "";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && cfg.hero?.subtitle) {
      metaDesc.setAttribute("content", cfg.hero.subtitle);
    }
  }

  /* ---------- Navbar ---------- */
  function initNavbar() {
    setText("nav-logo", cfg.logoText || cfg.websiteName);
    const logo = document.getElementById("nav-logo");
    if (logo) logo.href = "#home";

    const navLinks = document.getElementById("nav-links");
    if (navLinks && Array.isArray(cfg.nav)) {
      navLinks.innerHTML = "";
      cfg.nav.forEach((item) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = item.href || "#";
        a.textContent = item.label || "";
        li.appendChild(a);
        navLinks.appendChild(li);
      });
    }

    const navWa = document.getElementById("nav-whatsapp");
    setText("nav-whatsapp-label", cfg.contact?.whatsapp?.label || "WhatsApp");
    if (navWa) {
      navWa.setAttribute("data-whatsapp", "");
      navWa.href = getWhatsAppUrl();
    }
  }

  /* ---------- Hero ---------- */
  function initHero() {
    const h = cfg.hero || {};

    setText("hero-title-desktop", h.title);
    setText("hero-subtitle-desktop", h.subtitle);
    setText("hero-title-mobile", h.title);
    setText("hero-subtitle-mobile", h.subtitle);

    setImage("hero-image-desktop", h.desktopImage, h.title);
    setImage("hero-image-mobile", h.mobileImage, h.title);

    const desktopActions = document.getElementById("hero-actions-desktop");
    const mobileActions = document.getElementById("hero-actions-mobile");

    function fillHeroActions(container) {
      if (!container) return;
      container.innerHTML = "";
      if (h.primaryButton) {
        container.appendChild(
          createButton({
            label: h.primaryButton.label,
            href: h.primaryButton.href,
            variant: "primary",
          })
        );
      }
      if (h.secondaryButton) {
        container.appendChild(
          createButton({
            label: h.secondaryButton.label,
            href: h.secondaryButton.href,
            variant: "outline",
          })
        );
      }
    }

    fillHeroActions(desktopActions);
    fillHeroActions(mobileActions);
  }

  /* ---------- About ---------- */
  function initAbout() {
    const a = cfg.about || {};
    setText("about-title", a.title);
    setText("about-text", a.paragraph);
    setImage("about-image", a.image, a.title);

    const btn = document.getElementById("about-button");
    if (btn && a.button) {
      btn.textContent = a.button.label || "";
      btn.href = a.button.href || "#contact";
    }
  }

  /* ---------- Services ---------- */
  function initServices() {
    const sec = cfg.sections?.services || {};
    setText("services-title", sec.title);
    setText("services-subtitle", sec.subtitle);

    const grid = document.getElementById("services-grid");
    if (!grid || !Array.isArray(cfg.services)) return;

    grid.innerHTML = "";
    cfg.services.forEach((service) => {
      const card = document.createElement("article");
      card.className = "service-card reveal";
      card.innerHTML = `
        <div class="service-card__icon" aria-hidden="true">${escapeHtml(service.icon || "")}</div>
        <h3 class="service-card__title">${escapeHtml(service.title || "")}</h3>
        <p class="service-card__desc">${escapeHtml(service.description || "")}</p>
      `;
      grid.appendChild(card);
    });
  }

  /* ---------- Gallery ---------- */
  function initGallery() {
    const sec = cfg.sections?.gallery || {};
    setText("gallery-title", sec.title);
    setText("gallery-subtitle", sec.subtitle);

    const grid = document.getElementById("gallery-grid");
    if (!grid || !Array.isArray(cfg.gallery)) return;

    grid.innerHTML = "";
    cfg.gallery.forEach((item) => {
      const figure = document.createElement("figure");
      figure.className = "gallery__item reveal";
      const img = document.createElement("img");
      img.src = item.src || "";
      img.alt = item.alt || "";
      img.loading = "lazy";
      figure.appendChild(img);
      grid.appendChild(figure);
    });
  }

  /* ---------- Contact ---------- */
  function initContact() {
    const c = cfg.contact || {};
    setText("contact-title", c.title);
    setText("contact-subtitle", c.subtitle);

    const grid = document.getElementById("contact-grid");
    if (!grid) return;

    const items = [
      {
        key: "whatsapp",
        data: c.whatsapp,
        whatsapp: true,
        className: "contact-card--whatsapp",
      },
      { key: "phone", data: c.phone },
      { key: "email", data: c.email },
      { key: "instagram", data: c.instagram },
      { key: "youtube", data: c.youtube },
    ];

    grid.innerHTML = "";
    items.forEach(({ data, whatsapp, className }) => {
      if (!data) return;
      const card = document.createElement("a");
      card.className = `contact-card reveal ${className || ""}`;
      if (whatsapp) {
        card.setAttribute("data-whatsapp", "");
        card.href = getWhatsAppUrl();
        card.target = "_blank";
        card.rel = "noopener noreferrer";
      } else {
        card.href = data.href || "#";
        if (data.href && data.href.startsWith("http")) {
          card.target = "_blank";
          card.rel = "noopener noreferrer";
        }
      }
      card.innerHTML = `
        <p class="contact-card__label">${escapeHtml(data.label || "")}</p>
        <p class="contact-card__value">${escapeHtml(data.value || "")}</p>
      `;
      grid.appendChild(card);
    });
  }

  /* ---------- Footer ---------- */
  function initFooter() {
    const f = cfg.footer || {};
    setText("footer-logo", cfg.logoText || cfg.websiteName);
    const footerLogo = document.getElementById("footer-logo");
    if (footerLogo) footerLogo.href = "#home";

    setText("footer-tagline", f.tagline);
    setText("footer-copyright", f.copyright);
    setText("footer-links-heading", f.linksHeading);
    setText("footer-social-heading", f.socialHeading);

    const footerLinks = document.getElementById("footer-links");
    if (footerLinks && Array.isArray(cfg.nav)) {
      footerLinks.innerHTML = "";
      cfg.nav.forEach((item) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = item.href || "#";
        a.textContent = item.label || "";
        li.appendChild(a);
        footerLinks.appendChild(li);
      });
    }

    const footerSocial = document.getElementById("footer-social");
    if (footerSocial && Array.isArray(cfg.social)) {
      footerSocial.innerHTML = "";
      cfg.social.forEach((item) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = item.href || "#";
        a.textContent = item.label || "";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.appendChild(a);
        footerSocial.appendChild(li);
      });
    }

    const floatBtn = document.getElementById("whatsapp-float");
    if (floatBtn) {
      floatBtn.href = getWhatsAppUrl();
      floatBtn.setAttribute("data-whatsapp", "");
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("nav-menu");
    const links = document.getElementById("nav-links");

    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
      const open = toggle.classList.toggle("is-open");
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });

    if (links) {
      links.addEventListener("click", (e) => {
        if (e.target.matches("a")) {
          toggle.classList.remove("is-open");
          menu.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  /* ---------- Scroll: navbar shadow & active link ---------- */
  function initScrollEffects() {
    const navbar = document.getElementById("navbar");
    const sections = document.querySelectorAll("section[id], #home");
    const navAnchors = document.querySelectorAll(".navbar__links a");

    window.addEventListener(
      "scroll",
      () => {
        if (navbar) {
          navbar.classList.toggle("is-scrolled", window.scrollY > 8);
        }

        let current = "";
        sections.forEach((section) => {
          const top = section.offsetTop - 100;
          if (window.scrollY >= top) {
            current = section.getAttribute("id") || "";
          }
        });

        navAnchors.forEach((link) => {
          const href = link.getAttribute("href") || "";
          link.classList.toggle("is-active", href === `#${current}`);
        });
      },
      { passive: true }
    );
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }

  /* ---------- Init ---------- */
  function init() {
    applyTheme();
    initMeta();
    initNavbar();
    initHero();
    initAbout();
    initServices();
    initGallery();
    initContact();
    initFooter();
    bindWhatsAppLinks();
    initMobileMenu();
    initScrollEffects();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
