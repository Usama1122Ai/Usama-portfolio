const body = document.body;
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = [...document.querySelectorAll("section[id], footer[id]")];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const decorativeIcons = [...document.querySelectorAll("i[data-lucide]")];
const CONTACT_FORM_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxSNBAK1dEJFuTdTQjPRdqnI59-AtftdGIOOu7TfU90pMpr7Cg6r8DMlHkpFXPzn636DA/exec";

decorativeIcons.forEach((icon) => {
  icon.setAttribute("aria-hidden", "true");
});

window.addEventListener("load", () => {
  body.classList.add("loaded");
  if (window.lucide) {
    window.lucide.createIcons();
  }
});

const setNavOpen = (isOpen) => {
  body.classList.toggle("nav-open", isOpen);
  menuToggle?.setAttribute("aria-expanded", String(isOpen));
};

menuToggle?.addEventListener("click", () => {
  setNavOpen(!body.classList.contains("nav-open"));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setNavOpen(false);
  });
});

window.addEventListener(
  "scroll",
  () => {
    if (!body.classList.contains("nav-open")) return;
    setNavOpen(false);
  },
  { passive: true }
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeLink = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (!activeLink) return;

        navLinks.forEach((link) => link.classList.remove("active"));
        activeLink.classList.add("active");
      });
    },
    {
      rootMargin: "-40% 0px -50% 0px",
      threshold: 0.01,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

const revealItems = [
  ...document.querySelectorAll(
    ".about .section-inner, .resume .center-heading, .timeline-item, .skills .center-heading, .skill-list span, .work-grid, .project-card, .stats-grid div, .services .center-heading, .service-card, .testimonial-grid > *, .blog .center-heading, .blog-grid article, .footer-grid > div"
  ),
];

revealItems.forEach((item, index) => {
  item.classList.add("reveal");
  item.style.setProperty("--reveal-delay", `${(index % 6) * 70}ms`);
});

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.12,
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const statValues = [...document.querySelectorAll(".stats-grid strong")];

const animateStat = (element) => {
  if (element.dataset.animated === "true") return;

  const match = element.textContent.trim().match(/^(\D*)([\d.]+)(.*)$/);
  if (!match) return;

  element.dataset.animated = "true";
  const [, prefix, value, suffix] = match;
  const target = Number(value);
  const duration = 1350;
  const start = performance.now();
  element.parentElement?.classList.add("is-counting");

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    element.textContent = `${prefix}${current}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
      return;
    }

    element.textContent = `${prefix}${value}${suffix}`;
    setTimeout(() => element.parentElement?.classList.remove("is-counting"), 350);
  };

  requestAnimationFrame(tick);
};

if (!prefersReducedMotion && statValues.length && "IntersectionObserver" in window) {
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateStat(entry.target);
        statsObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.55,
    }
  );

  statValues.forEach((value) => statsObserver.observe(value));
}

const contactForm = document.querySelector("[data-contact-form]");
const contactStatus = contactForm?.querySelector("[data-form-status]");
let contactFormSubmitting = false;

const setContactStatus = (message, type = "") => {
  if (!contactStatus) return;
  contactStatus.textContent = message;
  contactStatus.classList.toggle("is-success", type === "success");
  contactStatus.classList.toggle("is-error", type === "error");
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (contactFormSubmitting) return;

  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.querySelector("span");
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const website = String(formData.get("website") || "").trim();

  if (website) {
    form.reset();
    setContactStatus("Thanks, your message has been received.", "success");
    return;
  }

  if (!name || !email || !subject || !message) {
    setContactStatus("Please complete all fields before sending.", "error");
    form.querySelector(":invalid")?.focus();
    return;
  }

  if (!isValidEmail(email)) {
    setContactStatus("Please enter a valid email address.", "error");
    form.querySelector('input[name="email"]')?.focus();
    return;
  }

  if (!CONTACT_FORM_ENDPOINT) {
    setContactStatus("Contact form endpoint is not configured yet.", "error");
    return;
  }

  formData.set("name", name);
  formData.set("email", email);
  formData.set("subject", subject);
  formData.set("message", message);
  formData.set("source", window.location.href);
  formData.set("submitted_at", new Date().toISOString());

  contactFormSubmitting = true;
  submitButton?.setAttribute("disabled", "true");
  if (submitLabel) submitLabel.textContent = "Sending";
  setContactStatus("Sending your message...", "");

  try {
    await fetch(CONTACT_FORM_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      body: formData,
    });

    form.reset();
    setContactStatus("Thanks! Your message has been submitted.", "success");
  } catch (error) {
    setContactStatus("The message could not be sent. Please try again or email me directly.", "error");
  } finally {
    contactFormSubmitting = false;
    submitButton?.removeAttribute("disabled");
    if (submitLabel) submitLabel.textContent = "Send Message";
  }
});

document.querySelector(".review-form")?.addEventListener("submit", (event) => {
  const form = event.currentTarget;
  const name = form.querySelector('input[name="reviewer_name"]')?.value.trim();
  const role = form.querySelector('input[name="reviewer_role"]')?.value.trim();
  const message = form.querySelector('textarea[name="review_message"]')?.value.trim();
  if (!name || !role || !message) return;

  event.preventDefault();
  const subject = encodeURIComponent("New portfolio review from usamarazzaq.dev");
  const body = encodeURIComponent(
    `A client submitted a review for your portfolio.\n\nName: ${name}\nRole or company: ${role}\n\nReview:\n${message}\n\nYou can approve and add this testimonial to the website.`
  );
  window.location.href = `mailto:usama.razzaq8877@gmail.com?subject=${subject}&body=${body}`;
});
