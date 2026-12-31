/* ==========================================================================
   PORTFOLIO JAVASCRIPT — script.js
   Adds interactivity: mobile menu, filters, modals, copy buttons,
   scroll-spy navigation, scroll reveals, and contact form validation.
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   1. PROJECT DATA
   TIP: Edit this object to swap in your own projects and GitHub links.
   -------------------------------------------------------------------------- */
const PROJECTS = {
  taskflow: {
    id: "taskflow",
    title: "TaskFlow",
    meta: "Full-Stack / 2026",
    image: "assets/project-taskflow.jpg",
    imageAlt: "TaskFlow dark-mode Kanban board interface showing three task columns",
    overview:
      "A clean, keyboard-friendly Kanban board built to help small teams and solo learners organize daily tasks without visual clutter. Includes priority filters, quick task creation, and instant persistence across reloads.",
    highlights: [
      "Three-column workflow (Backlog, In Progress, Completed) built with CSS Grid.",
      "Fast client-side search and priority filtering with instant DOM updates.",
      "Backend REST API design supporting create, update, and delete operations.",
      "Accessible keyboard focus states and responsive stacked layout on mobile."
    ],
    stack: ["HTML5", "CSS Grid", "JavaScript", "Node.js", "REST API"],
    githubUrl: "https://github.com"
  },
  skyline: {
    id: "skyline",
    title: "Skyline Weather",
    meta: "Frontend / 2026",
    image: "assets/project-skyline.jpg",
    imageAlt: "Skyline Weather dark-mode forecast app showing temperature curve graph",
    overview:
      "A weather forecast web app focused on clarity and calm visual hierarchy. It fetches forecast data, translates hourly values into a readable temperature curve, and gracefully handles loading or offline error states.",
    highlights: [
      "Asynchronous Fetch API integration with clean error handling and retry states.",
      "Custom responsive SVG temperature curve inspired by minimalist dashboards.",
      "City search input with debouncing to avoid unnecessary network requests.",
      "Unit switcher architecture supporting both Celsius and Fahrenheit."
    ],
    stack: ["HTML5", "CSS3", "Fetch API", "SVG Charts", "Responsive UI"],
    githubUrl: "https://github.com"
  },
  marknote: {
    id: "marknote",
    title: "Marknote",
    meta: "UI Design / 2025",
    image: "assets/project-marknote.jpg",
    imageAlt: "Marknote split-pane dark-mode Markdown editor and live preview",
    overview:
      "A distraction-free Markdown editor created for developers who write READMEs, technical notes, and study guides. The split-pane interface pairs monospace writing comfort with crisp editorial preview typography.",
    highlights: [
      "Balanced two-column split layout that smoothly collapses to tabs on mobile.",
      "CSS custom property theming system tuned for long low-light writing sessions.",
      "Clean typographic scale with syntax-friendly code block formatting.",
      "Autosave architecture using browser localStorage with clear save status."
    ],
    stack: ["Semantic HTML", "CSS Variables", "JavaScript", "localStorage", "UI Design"],
    githubUrl: "https://github.com"
  },
  ledger: {
    id: "ledger",
    title: "Ledger",
    meta: "Full-Stack / 2025",
    image: "assets/project-ledger.jpg",
    imageAlt: "Ledger personal expense tracker interface displaying cash flow trends",
    overview:
      "A personal budget and expense tracker that helps users understand monthly cash flow at a glance. Built to practice relational database modeling, clean CRUD endpoints, and readable financial summaries.",
    highlights: [
      "PostgreSQL schema modeling transactions, categories, and monthly budgets.",
      "Express API endpoints validating incoming amounts and dates server-side.",
      "Clear income vs. expense visual summaries using accessible contrast.",
      "One-click CSV export for opening personal records in spreadsheets."
    ],
    stack: ["JavaScript", "Node.js", "Express", "PostgreSQL", "CSV Export"],
    githubUrl: "https://github.com"
  }
};

/* --------------------------------------------------------------------------
   2. HELPER UTILITIES
   -------------------------------------------------------------------------- */
let toastTimer = null;

/**
 * Displays a brief confirmation banner in the bottom-right corner.
 */
function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toast-message");
  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

/**
 * Copies text to clipboard using the modern API with a reliable fallback
 * for older browsers or local file previews.
 */
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy fallback below.
    }
  }

  const tempInput = document.createElement("textarea");
  tempInput.value = text;
  tempInput.setAttribute("readonly", "");
  tempInput.style.position = "fixed";
  tempInput.style.left = "-9999px";
  document.body.appendChild(tempInput);
  tempInput.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  document.body.removeChild(tempInput);
  return copied;
}

/* --------------------------------------------------------------------------
   3. MOBILE NAVIGATION MENU
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  if (!menuToggle || !mobileNav) return;

  function setMenuOpen(isOpen) {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileNav.hidden = !isOpen;
  }

  menuToggle.addEventListener("click", () => {
    const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!currentlyOpen);
  });

  // Close the drawer when a link is clicked
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  // Close when pressing Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileNav.hidden) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  // Close if user clicks outside the header
  document.addEventListener("click", (event) => {
    const header = document.getElementById("site-header");
    if (header && !mobileNav.hidden && !header.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  // Ensure menu resets when resizing back to desktop width
  window.addEventListener("resize", () => {
    if (window.innerWidth > 720 && !mobileNav.hidden) {
      setMenuOpen(false);
    }
  });

  return { close: () => setMenuOpen(false) };
}

/* --------------------------------------------------------------------------
   4. HEADER SCROLL EFFECT & SCROLL-SPY NAVIGATION
   -------------------------------------------------------------------------- */
function initHeaderAndScrollSpy() {
  const header = document.getElementById("site-header");
  const navLinks = document.querySelectorAll(".nav-desktop .nav-link");
  const sections = Array.from(navLinks)
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  function updateHeaderStyle() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);

    // Clear active section highlight when back at the top hero area
    if (window.scrollY < 180) {
      navLinks.forEach((link) => link.classList.remove("is-active"));
    }
  }

  updateHeaderStyle();
  window.addEventListener("scroll", updateHeaderStyle, { passive: true });

  // Highlight the navigation link matching the section currently in view
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/* --------------------------------------------------------------------------
   5. SCROLL REVEAL ANIMATIONS
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");
  if (revealElements.length === 0) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   6. PROJECT CATEGORY FILTERS
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  const emptyState = document.getElementById("projects-empty");

  if (filterButtons.length === 0 || projectCards.length === 0) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      // Update active button state
      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      // Show matching cards, hide the rest
      let visibleCount = 0;
      projectCards.forEach((card) => {
        const matches =
          selectedFilter === "all" || card.dataset.category === selectedFilter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
          visibleCount += 1;
        }
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    });
  });
}

/* --------------------------------------------------------------------------
   7. ACCESSIBLE MODAL HELPERS (Project Case Study & Resume)
   -------------------------------------------------------------------------- */
function initModals(mobileMenu) {
  let lastFocusedElement = null;
  let activeProjectId = null;

  function openModal(modal, trigger) {
    if (!modal) return;
    lastFocusedElement = trigger || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");

    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  // --- Project Case Study Modal ---
  const projectModal = document.getElementById("project-modal");
  const closeProjectBtn = document.getElementById("close-project-modal");
  const copyProjectLinkBtn = document.getElementById("modal-copy-link");

  const modalTitle = document.getElementById("modal-title");
  const modalMeta = document.getElementById("modal-meta");
  const modalImage = document.getElementById("modal-image");
  const modalOverview = document.getElementById("modal-overview");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTags = document.getElementById("modal-tags");
  const modalGithubLink = document.getElementById("modal-github-link");

  document.querySelectorAll("[data-open-project]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const id = trigger.dataset.openProject;
      const project = PROJECTS[id];
      if (!project || !projectModal) return;

      activeProjectId = id;
      modalTitle.textContent = project.title;
      modalMeta.textContent = project.meta;
      modalImage.src = project.image;
      modalImage.alt = project.imageAlt;
      modalOverview.textContent = project.overview;
      modalGithubLink.href = project.githubUrl;

      // Populate highlight bullets safely with textContent (prevents XSS)
      modalHighlights.innerHTML = "";
      project.highlights.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalHighlights.appendChild(li);
      });

      // Populate tech stack tags
      modalTags.innerHTML = "";
      project.stack.forEach((tech) => {
        const li = document.createElement("li");
        li.textContent = tech;
        modalTags.appendChild(li);
      });

      openModal(projectModal, trigger);
    });
  });

  if (closeProjectBtn) {
    closeProjectBtn.addEventListener("click", () => closeModal(projectModal));
  }

  if (copyProjectLinkBtn) {
    copyProjectLinkBtn.addEventListener("click", async () => {
      const url = new URL(window.location.href);
      url.hash = activeProjectId ? `projects` : "projects";
      const ok = await copyText(url.toString());
      showToast(ok ? "Project section link copied!" : "Could not copy link.");
    });
  }

  // --- Resume Preview Modal ---
  const resumeModal = document.getElementById("resume-modal");
  const openResumeBtn = document.getElementById("open-resume-btn");
  const mobileResumeBtn = document.getElementById("mobile-resume-btn");
  const closeResumeBtn = document.getElementById("close-resume-modal");
  const printResumeBtn = document.getElementById("print-resume-btn");
  const downloadResumeBtn = document.getElementById("download-resume-btn");

  if (openResumeBtn) {
    openResumeBtn.addEventListener("click", () => openModal(resumeModal, openResumeBtn));
  }

  if (mobileResumeBtn) {
    mobileResumeBtn.addEventListener("click", () => {
      if (mobileMenu) mobileMenu.close();
      openModal(resumeModal, mobileResumeBtn);
    });
  }

  if (closeResumeBtn) {
    closeResumeBtn.addEventListener("click", () => closeModal(resumeModal));
  }

  if (printResumeBtn) {
    printResumeBtn.addEventListener("click", () => {
      window.print();
    });
  }

  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      const resumeText = [
        "ALEX RIVERA — FULL-STACK WEB DEVELOPER",
        "Bengaluru, India | hello@alexrivera.dev | https://github.com",
        "",
        "SUMMARY",
        "Junior full-stack developer passionate about semantic HTML, responsive CSS,",
        "modern JavaScript, and building clean user-facing web tools.",
        "",
        "TECHNICAL SKILLS",
        "- Frontend: HTML5, CSS3, Flexbox, CSS Grid, JavaScript (ES6+), React, ARIA",
        "- Backend: Node.js, Express, REST APIs, SQL, PostgreSQL",
        "- Tools: Git, GitHub, VS Code, npm, Browser DevTools, Figma",
        "",
        "FEATURED PROJECTS",
        "- TaskFlow: Full-stack Kanban task board with filters and persistent storage.",
        "- Skyline Weather: Responsive weather interface with live API forecasts and SVG curves.",
        "- Marknote: Split-pane dark-mode Markdown editor for technical notes.",
        "- Ledger: Expense tracker with monthly trend visuals and CSV exports."
      ].join("\n");

      const blob = new Blob([resumeText], { type: "text/plain;charset=utf-8" });
      const downloadUrl = URL.createObjectURL(blob);
      const tempLink = document.createElement("a");
      tempLink.href = downloadUrl;
      tempLink.download = "Alex-Rivera-Resume.txt";
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
      URL.revokeObjectURL(downloadUrl);

      showToast("Resume downloaded as Alex-Rivera-Resume.txt");
    });
  }

  // Close any open modal when clicking its dark backdrop or pressing Escape
  [projectModal, resumeModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (projectModal && !projectModal.hidden) closeModal(projectModal);
    if (resumeModal && !resumeModal.hidden) closeModal(resumeModal);
  });
}

/* --------------------------------------------------------------------------
   8. COPY EMAIL BUTTONS
   -------------------------------------------------------------------------- */
function initCopyEmailButtons() {
  const buttons = document.querySelectorAll("[data-copy-email]");

  buttons.forEach((button) => {
    const labelSpan = button.querySelector("span");
    const originalText = labelSpan ? labelSpan.textContent : button.textContent;

    button.addEventListener("click", async () => {
      const email = button.dataset.copyEmail;
      const ok = await copyText(email);

      if (ok) {
        button.classList.add("is-copied");
        if (labelSpan) {
          labelSpan.textContent = "Copied!";
        } else {
          button.textContent = "Copied!";
        }
        showToast(`Copied ${email}`);

        window.setTimeout(() => {
          button.classList.remove("is-copied");
          if (labelSpan) {
            labelSpan.textContent = originalText;
          } else {
            button.textContent = originalText;
          }
        }, 2000);
      } else {
        showToast(`Email: ${email}`);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   9. CONTACT FORM VALIDATION & SUBMISSION
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const successPanel = document.getElementById("form-success");
  const successText = document.getElementById("success-message-text");
  const resetBtn = document.getElementById("reset-form-btn");
  const submitBtn = document.getElementById("submit-btn");

  if (!form || !successPanel) return;

  const fields = {
    name: {
      input: document.getElementById("contact-name"),
      error: document.getElementById("error-name"),
      validate: (value) => {
        if (!value) return "Please enter your name.";
        if (value.length < 2) return "Name should be at least 2 characters.";
        return "";
      }
    },
    email: {
      input: document.getElementById("contact-email"),
      error: document.getElementById("error-email"),
      validate: (value) => {
        if (!value) return "Please enter your email address.";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return "Please enter a valid email address.";
        return "";
      }
    },
    subject: {
      input: document.getElementById("contact-subject"),
      error: document.getElementById("error-subject"),
      validate: (value) => {
        if (!value) return "Please add a short subject.";
        if (value.length < 3) return "Subject should be at least 3 characters.";
        return "";
      }
    },
    message: {
      input: document.getElementById("contact-message"),
      error: document.getElementById("error-message"),
      validate: (value) => {
        if (!value) return "Please write a message.";
        if (value.length < 10) return "Message should be at least 10 characters.";
        return "";
      }
    }
  };

  function validateField(key) {
    const field = fields[key];
    const value = field.input.value.trim();
    const message = field.validate(value);

    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  // Clear or update error messages as the user types
  Object.keys(fields).forEach((key) => {
    const { input } = fields[key];
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        validateField(key);
      }
    });
    input.addEventListener("blur", () => {
      if (input.value.trim() !== "") {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalid = null;
    let allValid = true;

    Object.keys(fields).forEach((key) => {
      const isValid = validateField(key);
      if (!isValid) {
        allValid = false;
        if (!firstInvalid) firstInvalid = fields[key].input;
      }
    });

    if (!allValid) {
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const senderName = fields.name.input.value.trim();

    // Brief feedback state (simulates sending to a backend)
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    window.setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;

      form.hidden = true;
      successPanel.hidden = false;
      if (successText) {
        successText.textContent = `Thanks, ${senderName}! Your demo message passed validation. Connect a form service later to send real emails.`;
      }
      showToast("Message sent (demo mode)");
      form.reset();
    }, 500);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      Object.keys(fields).forEach((key) => {
        fields[key].error.textContent = "";
        fields[key].input.setAttribute("aria-invalid", "false");
      });
      successPanel.hidden = true;
      form.hidden = false;
      fields.name.input.focus();
    });
  }
}

/* --------------------------------------------------------------------------
   10. BACK TO TOP & FOOTER YEAR
   -------------------------------------------------------------------------- */
function initFooterUtilities() {
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/* --------------------------------------------------------------------------
   11. START EVERYTHING ONCE THE HTML IS READY
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const mobileMenu = initMobileMenu();
  initHeaderAndScrollSpy();
  initScrollReveal();
  initProjectFilters();
  initModals(mobileMenu);
  initCopyEmailButtons();
  initContactForm();
  initFooterUtilities();
});
