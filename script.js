const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const prefersMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navLinks?.classList.toggle("is-open", !isExpanded);
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  });
});

// Project filters
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    projectCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

// Case study dialogs
let lastTrigger = null;
document.querySelectorAll(".project-link[href^='#case-']").forEach((link) => {
  const dialog = document.querySelector(link.getAttribute("href"));
  if (!(dialog instanceof HTMLDialogElement)) return;
  link.addEventListener("click", (event) => {
    event.preventDefault();
    lastTrigger = link;
    dialog.showModal();
  });
});

document.querySelectorAll("dialog.case").forEach((dialog) => {
  dialog.querySelector(".case-close")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => lastTrigger?.focus());
});

// Copy email
const toast = document.querySelector(".toast");
let toastTimer;
const showToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
};

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Copied ✓";
      showToast("Email copied to clipboard");
      window.setTimeout(() => (button.textContent = "Copy email"), 2200);
    } catch {
      window.location.href = `mailto:${button.dataset.copy}`;
    }
  });
});

// Scroll reveals
const revealTargets = document.querySelectorAll(
  ".section-heading, .expertise-card, .project-card, .about-stamp, .about-copy, .timeline-entry, .earlier-experience, .education-block, .skills-block, .contact-inner > .eyebrow, .contact-inner > h2, .contact-inner > .contact-copy, .contact-email-row, .contact-cards, .contact-bottom",
);

if ("IntersectionObserver" in window && prefersMotion) {
  document.body.classList.add("has-motion");
  revealTargets.forEach((target, index) => {
    target.dataset.reveal = "";
    if (target.matches(".project-card, .timeline-entry, .expertise-card")) {
      target.style.setProperty("--reveal-delay", `${(index % 3) * 90}ms`);
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}

// Scroll progress bar
let scrollUpdatePending = false;
const updateScrollProgress = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  document.documentElement.style.setProperty("--scroll-progress", `${progress}%`);
  scrollUpdatePending = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (!scrollUpdatePending) {
      scrollUpdatePending = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  },
  { passive: true },
);
updateScrollProgress();

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

// Highlight the nav link for the section in view.
const navSections = [...document.querySelectorAll("#expertise, #work, #about, #experience, #contact")];
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks?.querySelectorAll("a").forEach((link) => {
          link.classList.toggle("is-current", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  navSections.forEach((section) => sectionObserver.observe(section));
}

if (prefersMotion) {
  // Cycle the serif word in the hero headline.
  const rotator = document.querySelector(".word-rotator");
  const words = ["useful.", "human.", "simple.", "grounded."];
  let wordIndex = 0;
  const renderWord = (word) => {
    rotator.replaceChildren(
      ...[...word].map((character, index) => {
        const letter = document.createElement("span");
        letter.textContent = character;
        letter.style.setProperty("--i", index);
        return letter;
      }),
    );
  };
  if (rotator) {
    renderWord(words[0]);
    window.setTimeout(() => {
      window.setInterval(() => {
        if (document.hidden) return;
        rotator.classList.add("is-leaving");
        window.setTimeout(() => {
          wordIndex = (wordIndex + 1) % words.length;
          rotator.classList.remove("is-leaving");
          renderWord(words[wordIndex]);
        }, 480);
      }, 2800);
    }, 1400);
  }

  // Count up numeric highlights once they scroll into view.
  document.querySelectorAll("[data-count]").forEach((element) => {
    const target = Number(element.dataset.count);
    const prefix = element.textContent.trim().startsWith("~") ? "~" : "";
    const countObserver = new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / 1400, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${prefix}${Math.round(target * eased)}`;
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    });
    countObserver.observe(element);
  });
}

if (prefersMotion && finePointer) {
  // Hero art drifts with the cursor.
  const hero = document.querySelector(".hero");
  hero?.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--px", ((event.clientX - rect.left) / rect.width - 0.5) * 2);
    hero.style.setProperty("--py", ((event.clientY - rect.top) / rect.height - 0.5) * 2);
  });
  hero?.addEventListener("pointerleave", () => {
    hero.style.setProperty("--px", 0);
    hero.style.setProperty("--py", 0);
  });

  // Project art tilts toward the cursor with a soft spotlight.
  document.querySelectorAll(".project-art").forEach((art) => {
    const glare = document.createElement("span");
    glare.className = "card-glare";
    glare.setAttribute("aria-hidden", "true");
    art.append(glare);

    art.addEventListener("pointermove", (event) => {
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      art.classList.add("is-tilting");
      art.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
      art.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
      art.style.setProperty("--mx", `${x * 100}%`);
      art.style.setProperty("--my", `${y * 100}%`);
    });
    art.addEventListener("pointerleave", () => {
      art.classList.remove("is-tilting");
      art.style.setProperty("--rx", "0deg");
      art.style.setProperty("--ry", "0deg");
    });
  });

  // Buttons lean toward the cursor.
  document.querySelectorAll(".hero-actions .button, .nav-contact, .copy-button").forEach((button) => {
    button.classList.add("magnetic");
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--mag-x", `${(event.clientX - rect.left - rect.width / 2) * 0.22}px`);
      button.style.setProperty("--mag-y", `${(event.clientY - rect.top - rect.height / 2) * 0.35}px`);
    });
    button.addEventListener("pointerleave", () => {
      button.style.setProperty("--mag-x", "0px");
      button.style.setProperty("--mag-y", "0px");
    });
  });
}
