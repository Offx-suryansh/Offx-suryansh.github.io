(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ========================================================================
     1. Minimalist Page Loader
     ======================================================================== */
  const loader = document.querySelector("#page-loader");
  const loaderBar = document.querySelector("#loader-bar");

  const dismissLoader = () => {
    if (!loader || loader.classList.contains("is-hidden")) return;
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
    window.setTimeout(() => {
      loader.setAttribute("hidden", "");
    }, 600);
  };

  if (loader) {
    if (prefersReducedMotion) {
      dismissLoader();
    } else {
      document.body.classList.add("is-loading");
      requestAnimationFrame(() => {
        if (loaderBar) loaderBar.style.transform = "scaleX(1)";
      });
      const finishLoader = () => window.setTimeout(dismissLoader, 500);
      if (document.readyState === "complete") {
        finishLoader();
      } else {
        window.addEventListener("load", finishLoader, { once: true });
        // Failsafe so the loader can never trap a visitor
        window.setTimeout(dismissLoader, 1600);
      }
    }
  }

  /* ========================================================================
     2. Mobile Navigation Toggle
     ======================================================================== */
  const menuToggle = document.querySelector("#menu-toggle");
  const navLinks = document.querySelector("#nav-links");

  const closeMenu = () => {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("is-open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ========================================================================
     3. Scroll Progress, Sticky Header & Back-to-Top Ring
     ======================================================================== */
  const header = document.querySelector("#site-header");
  const progressBar = document.querySelector("#scroll-progress-bar");
  const backToTop = document.querySelector("#back-to-top");
  const bttProgress = document.querySelector("#btt-ring-progress");
  const BTT_CIRCUMFERENCE = 2 * Math.PI * 19; // r = 19 -> ~119.38

  let scrollTicking = false;
  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

    if (header) header.classList.toggle("is-scrolled", scrollTop > 20);
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    if (bttProgress) {
      bttProgress.style.strokeDashoffset = String(BTT_CIRCUMFERENCE * (1 - ratio));
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", scrollTop > 380);
    }
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ========================================================================
     4. Active Navigation Highlighting
     ======================================================================== */
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[data-nav]"));
  const sections = navAnchors
    .map((anchor) => document.getElementById(anchor.dataset.nav))
    .filter(Boolean);

  if (navAnchors.length && sections.length && "IntersectionObserver" in window) {
    const setActiveNav = (id) => {
      navAnchors.forEach((a) => {
        a.classList.toggle("is-active", a.dataset.nav === id);
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0.05, 0.25, 0.5]
      }
    );

    sections.forEach((sec) => navObserver.observe(sec));

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < 160) {
          navAnchors.forEach((a) => a.classList.remove("is-active"));
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     5. Custom Cursor (Desktop Pointer: Fine Only)
     ======================================================================== */
  const cursorDot = document.querySelector("#cursor-dot");
  const cursorRing = document.querySelector("#cursor-ring");
  const cursorLabel = document.querySelector("#cursor-label");

  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let cursorVisible = false;

    document.body.classList.add("has-custom-cursor");

    document.addEventListener(
      "mousemove",
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        if (!cursorVisible) {
          cursorVisible = true;
          ringX = mouseX;
          ringY = mouseY;
          cursorDot.classList.remove("is-hidden");
          cursorRing.classList.remove("is-hidden");
        }
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      cursorDot.classList.add("is-hidden");
      cursorRing.classList.add("is-hidden");
      cursorVisible = false;
    });

    document.addEventListener("mousedown", () => cursorDot.classList.add("is-pressed"));
    document.addEventListener("mouseup", () => cursorDot.classList.remove("is-pressed"));

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    const interactiveSelector = "a, button, input, .skill-chip";
    document.addEventListener("mouseover", (event) => {
      const labeled = event.target.closest("[data-cursor]");
      const interactive = event.target.closest(interactiveSelector);

      if (interactive) {
        cursorRing.classList.add("is-hovering");
        cursorRing.classList.remove("is-labeled");
        if (cursorLabel) cursorLabel.textContent = "";
      } else if (labeled) {
        cursorRing.classList.add("is-labeled");
        cursorRing.classList.remove("is-hovering");
        if (cursorLabel) cursorLabel.textContent = labeled.dataset.cursor;
      }
    });

    document.addEventListener("mouseout", (event) => {
      const to = event.relatedTarget;
      const toInteractive = to && to.closest && to.closest(interactiveSelector);
      const toLabeled = to && to.closest && to.closest("[data-cursor]");
      if (!toInteractive) cursorRing.classList.remove("is-hovering");
      if (!toLabeled) {
        cursorRing.classList.remove("is-labeled");
        if (cursorLabel) cursorLabel.textContent = "";
      }
    });
  }

  /* ========================================================================
     6. Magnetic Buttons (Desktop Only)
     ======================================================================== */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = el.classList.contains("back-to-top") ? 0.28 : 0.18;
      el.addEventListener("mousemove", (event) => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
        const y = (event.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ========================================================================
     7. Hero Card 3D Tilt + Spotlight Card Borders
     ======================================================================== */
  const heroCard = document.querySelector("#hero-card");
  if (heroCard && isFinePointer && !prefersReducedMotion) {
    heroCard.addEventListener("mousemove", (event) => {
      const rect = heroCard.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 14;
      const rotateX = (0.5 - py) * 14;
      heroCard.classList.add("is-tilting");
      heroCard.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      heroCard.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      heroCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });
    heroCard.addEventListener("mouseleave", () => {
      heroCard.classList.remove("is-tilting");
      heroCard.style.transform = "";
    });
  }

  if (isFinePointer) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener(
        "mousemove",
        (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          card.style.setProperty("--my", `${event.clientY - rect.top}px`);

          // Subtle 3D tilt for project cards only (avoid interfering with terminal/form input)
          if (!prefersReducedMotion && card.classList.contains("project-card")) {
            const px = (event.clientX - rect.left) / rect.width;
            const py = (event.clientY - rect.top) / rect.height;
            const rx = (0.5 - py) * 3.2;
            const ry = (px - 0.5) * 3.2;
            card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          }
        },
        { passive: true }
      );
      card.addEventListener("mouseleave", () => {
        if (card.classList.contains("project-card")) {
          card.style.transform = "";
        }
      });
    });
  }

  /* ========================================================================
     8. Subtle Typewriter Effect for Developer Roles
     ======================================================================== */
  const typewriterEl = document.querySelector("#hero-typewriter");
  if (typewriterEl && !prefersReducedMotion) {
    const roles = [
      "Aspiring Full-Stack Developer",
      "Computer Science Student",
      "Web Development Enthusiast",
      "Building practical web apps"
    ];
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;

    const tick = () => {
      const current = roles[roleIndex];
      if (isDeleting) {
        charIndex -= 1;
        typewriterEl.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          window.setTimeout(tick, 320);
          return;
        }
        window.setTimeout(tick, 32);
      } else {
        charIndex += 1;
        typewriterEl.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          isDeleting = true;
          window.setTimeout(tick, 2200);
          return;
        }
        window.setTimeout(tick, 58);
      }
    };

    window.setTimeout(tick, 2400);
  }

  /* ========================================================================
     9. GSAP + ScrollTrigger Choreography (Progressive Enhancement)
     ======================================================================== */
  const initAnimations = () => {
    if (prefersReducedMotion || typeof window.gsap === "undefined") {
      document.querySelectorAll(".skill-card, .timeline-item").forEach((el) => {
        el.classList.add("is-inview", "is-active");
      });
      return;
    }

    const { gsap } = window;
    const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
    if (hasScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    document.documentElement.classList.add("gsap-ready");

    // Hero entrance timeline
    const heroDelay = loader && !loader.classList.contains("is-hidden") ? 0.35 : 0.05;
    const heroTl = gsap.timeline({ delay: heroDelay, defaults: { ease: "power3.out" } });

    heroTl
      .from(".hero-title .title-line > span", {
        yPercent: 112,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12
      })
      .from(
        ".hero-reveal",
        {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08
        },
        "-=0.55"
      );

    if (!hasScrollTrigger) return;

    // Subtle hero card parallax while scrolling past the hero
    if (heroCard) {
      gsap.to(".hero-card-wrap", {
        y: -36,
        ease: "none",
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: 0.6
        }
      });
    }

    // Section heading & group reveals
    gsap.utils.toArray(".reveal-group").forEach((group) => {
      gsap.from(group, {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: group,
          start: "top 86%",
          once: true
        }
      });
    });

    // Skills cards stagger + animated bottom bar
    const skillsGrid = document.querySelector("#skills-grid");
    if (skillsGrid) {
      gsap.from(".skill-card", {
        y: 26,
        opacity: 0,
        duration: 0.68,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: skillsGrid,
          start: "top 84%",
          once: true,
          onEnter: () => {
            document.querySelectorAll(".skill-card").forEach((card, i) => {
              window.setTimeout(() => card.classList.add("is-inview"), 180 + i * 90);
            });
          }
        }
      });
    }

    // Projects Section: Divider sweep + HUD progress tracker + Cinematic card choreography
    const projectsDivider = document.querySelector("#projects-divider");
    if (projectsDivider) {
      gsap.from(projectsDivider, {
        scaleX: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: projectsDivider,
          start: "top 88%",
          once: true
        }
      });
    }

    const projectsList = document.querySelector("#projects-list");
    const projectsHudBar = document.querySelector("#projects-hud-bar");
    const projectsHudIndex = document.querySelector("#projects-hud-index");
    if (projectsList && projectsHudBar) {
      gsap.fromTo(
        projectsHudBar,
        { scaleX: 0.2 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: projectsList,
            start: "top 65%",
            end: "bottom 55%",
            scrub: 0.35
          }
        }
      );
    }

    const projectCards = gsap.utils.toArray(".project-card");
    projectCards.forEach((card, idx) => {
      const isReverse = card.classList.contains("project-card-reverse");
      const imageBox = card.querySelector(".project-image-box");
      const imageInner = card.querySelector(".project-image-inner");
      const imageEl = card.querySelector(".project-image-box img");
      const titleSpan = card.querySelector(".project-title-mask > span");
      const animParts = card.querySelectorAll(".project-anim");
      const tags = card.querySelectorAll(".tag-list span");
      const watermark = card.querySelector(".project-watermark");

      // Active in-view spotlight & HUD index sync
      ScrollTrigger.create({
        trigger: card,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => {
          projectCards.forEach((c) => c.classList.remove("is-active-card"));
          card.classList.add("is-active-card");
          if (projectsHudIndex) {
            projectsHudIndex.textContent = card.dataset.projectIndex || String(idx + 1).padStart(2, "0");
          }
        },
        onEnterBack: () => {
          projectCards.forEach((c) => c.classList.remove("is-active-card"));
          card.classList.add("is-active-card");
          if (projectsHudIndex) {
            projectsHudIndex.textContent = card.dataset.projectIndex || String(idx + 1).padStart(2, "0");
          }
        }
      });

      // Staggered entrance timeline per card
      const cardTl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: card,
          start: "top 86%",
          once: true
        }
      });

      cardTl.from(card, {
        y: 44,
        x: isReverse ? 22 : -22,
        opacity: 0,
        duration: 0.78,
        clearProps: "transform"
      });

      if (imageBox) {
        cardTl.fromTo(
          imageBox,
          {
            clipPath: isReverse ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.85,
            ease: "power4.out",
            clearProps: "clipPath"
          },
          "-=0.58"
        );
      }

      if (imageEl) {
        cardTl.from(
          imageEl,
          {
            scale: 1.2,
            duration: 1.0,
            ease: "power3.out",
            clearProps: "transform"
          },
          "<"
        );
      }

      if (titleSpan) {
        cardTl.from(
          titleSpan,
          {
            yPercent: 112,
            duration: 0.68,
            clearProps: "transform"
          },
          "-=0.68"
        );
      }

      if (animParts.length) {
        cardTl.from(
          animParts,
          {
            y: 18,
            opacity: 0,
            duration: 0.56,
            stagger: 0.08,
            clearProps: "transform"
          },
          "-=0.55"
        );
      }

      if (tags.length) {
        cardTl.from(
          tags,
          {
            y: 10,
            scale: 0.9,
            opacity: 0,
            duration: 0.4,
            stagger: 0.04,
            ease: "back.out(1.4)",
            clearProps: "transform"
          },
          "-=0.38"
        );
      }

      // Continuous scroll-linked image parallax inside each preview frame
      if (imageInner) {
        gsap.fromTo(
          imageInner,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6
            }
          }
        );
      }

      // Subtle opposite vertical drift on oversized index watermark
      if (watermark) {
        gsap.fromTo(
          watermark,
          { y: 26 },
          {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8
            }
          }
        );
      }
    });

    // Experience timeline scroll-drawn spine + nodes
    const timeline = document.querySelector("#experience-timeline");
    const timelineProgress = document.querySelector("#timeline-progress");
    if (timeline && timelineProgress) {
      gsap.to(timelineProgress, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: timeline,
          start: "top 78%",
          end: "bottom 68%",
          scrub: 0.4
        }
      });

      gsap.utils.toArray(".timeline-item").forEach((item) => {
        gsap.from(item, {
          x: 20,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: item,
            start: "top 85%",
            once: true,
            onEnter: () => item.classList.add("is-active")
          }
        });
      });
    }

    // Certificate items stagger
    const certContent = document.querySelector(".cert-content");
    if (certContent) {
      gsap.from(".certificate-item", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: certContent,
          start: "top 85%",
          once: true
        }
      });
    }

    // Refresh ScrollTrigger positions once all images finish loading
    window.addEventListener("load", () => {
      window.ScrollTrigger.refresh();
    });
  };

  initAnimations();

  /* ========================================================================
     10. Copy Email Button
     ======================================================================== */
  const copyButton = document.querySelector("#copy-email");
  const copyStatus = document.querySelector("#copy-status");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyButton.textContent = "Copied ✓";
        copyButton.classList.add("is-copied");
        if (copyStatus) copyStatus.textContent = "Email address copied to clipboard.";
      } catch {
        if (copyStatus) {
          copyStatus.textContent = `Copy not available here. Email me at ${email}.`;
        }
      }
      window.setTimeout(() => {
        copyButton.textContent = "Copy email";
        copyButton.classList.remove("is-copied");
      }, 2000);
    });
  }

  /* ========================================================================
     11. Resume Print / Open Button (Preserves original functionality)
     ======================================================================== */
  const printButton = document.querySelector("#print-resume");
  if (printButton) {
    printButton.addEventListener("click", () => {
      window.open("resume.html", "_blank", "noopener,noreferrer");
    });
  }

  /* ========================================================================
     12. Interactive Developer Terminal (Upgraded, Backward-Compatible)
     ======================================================================== */
  const terminalForm = document.querySelector("#terminal-form");
  const terminalInput = document.querySelector("#terminal-input");
  const terminalOutput = document.querySelector("#terminal-output");
  const terminalChips = document.querySelectorAll(".terminal-chip");

  const sectionTargets = {
    home: "#home",
    about: "#about",
    skills: "#skills",
    projects: "#projects",
    experience: "#experience",
    resume: "#resume",
    terminal: "#terminal",
    contact: "#contact"
  };

  const terminalCommands = {
    help: [
      "Available commands:",
      "  about        — Who I am and what I'm focused on",
      "  projects     — All 5 projects with live demo & repo links",
      "  skills       — Languages, frameworks, databases & tools",
      "  experience   — Internship and training experience",
      "  certificates — Courses & LinkedIn credentials",
      "  education    — Academic background",
      "  contact      — Email & direct social profiles",
      "  socials      — GitHub, LinkedIn, Instagram, CVIn.bio",
      "  resume       — Open or jump to the print-ready resume",
      "  status       — Current availability & focus",
      "  whoami       — Short profile summary",
      "  ls           — List portfolio sections",
      "  open <name>  — Scroll to a section (e.g. open projects)",
      "  neofetch     — Portfolio system summary",
      "  date         — Current local date & time",
      "  echo <text>  — Repeat your message",
      "  clear        — Clear terminal history"
    ],
    about: [
      "I'm Suryansh Sharma, a Computer Science and Engineering student at Lamrin Tech Skills University Punjab.",
      "I enjoy learning web technologies and building practical projects as I explore full-stack development."
    ],
    projects: [
      "01. Voice Presentation Controller — https://suryanshsharma.runs-at.dev/voice-presentation-controller/",
      "02. ULTRON WEB — https://suryanshsharma.runs-at.dev/ULTRON-WEB/",
      "03. Crypto Tracker — https://suryanshsharma.runs-at.dev/crypto-tracker/",
      "04. CINEVERSE — https://cineverse-fullstack.onrender.com/#home",
      "05. AUREVIA Workforce Management — https://aurevia-workforce-management.onrender.com/index.html",
      "Type `open projects` to inspect previews & GitHub repositories."
    ],
    skills: [
      "Web Development:       HTML · CSS · JavaScript · Bootstrap",
      "Programming & Backend: Java · Spring Boot (beginner)",
      "Databases:             MongoDB · SQL Server",
      "Tools:                 Git · GitHub · VS Code · IntelliJ IDEA"
    ],
    experience: [
      "• Web Development Intern — Internboot (Nov 2025 – Jan 2026, 45 days)",
      "• AVR Bootcamp — NIELIT Ropar (Training, July 31, 2025)",
      "Type `certificates` or `open experience` for LinkedIn credential links."
    ],
    certificates: [
      "• AVR Bootcamp — NIELIT Ropar (July 31, 2025)",
      "• Web Development Internship — Internboot (Nov 28, 2025 – Jan 12, 2026)",
      "• AI Agents for Everyone & AI Bootcamp — Udemy (July 15, 2026)",
      "• SQL Server Foundations Course — ScholarHat",
      "• MongoDB Foundations Course for Beginners — ScholarHat",
      "• Life Skills (Jeevan Kaushal) 2.0 — Wadhwani Foundation",
      "• CS105: Introduction to Python — Saylor Academy (98.42%)",
      "Open the Experience section to follow the LinkedIn certificate links."
    ],
    education: [
      "• B.Tech — Computer Science and Engineering",
      "  Lamrin Tech Skills University Punjab · Expected Graduation: 2028",
      "• Class XII — Gurukul International School (2024)"
    ],
    contact: [
      "Email:     sharmasuryansh159@gmail.com",
      "GitHub:    https://github.com/Offx-suryansh",
      "LinkedIn:  https://www.linkedin.com/in/offxsuryansh/",
      "Instagram: https://www.instagram.com/offx.suryansh/",
      "CVIn.bio:  https://cvin.bio/suryansh-sharma"
    ],
    socials: [
      "GitHub:    https://github.com/Offx-suryansh",
      "LinkedIn:  https://www.linkedin.com/in/offxsuryansh/",
      "Instagram: https://www.instagram.com/offx.suryansh/",
      "CVIn.bio:  https://cvin.bio/suryansh-sharma"
    ],
    resume: [
      "Open the Resume section and choose View resume to see the print-ready version.",
      "Direct page: resume.html"
    ],
    whoami: [
      "offx / Suryansh Sharma — B.Tech CSE Student & Aspiring Full-Stack Developer based in India."
    ],
    status: [
      "Status:   Learning, collaborating & building practical web projects",
      "Focus:    Full-Stack Web Development (HTML/CSS/JS, Java, Spring Boot, SQL/NoSQL)",
      "Location: India"
    ],
    ls: [
      "home/  about/  skills/  projects/  experience/  resume.html  terminal/  contact/"
    ],
    neofetch: [
      "   ____   ____     offx@portfolio",
      "  / ___| / ___|    ──────────────────────────────",
      "  \\___ \\ \\___ \\    OS:       Web / GitHub Pages",
      "   ___) | ___) |   Stack:    HTML · CSS · Vanilla JS",
      "  |____/ |____/    Motion:   GSAP + ScrollTrigger",
      "                   Projects: 5 live & documented",
      "                   Creds:    7 verified certificates",
      "                   Contact:  sharmasuryansh159@gmail.com"
    ],
    clear: []
  };

  const commandNames = Object.keys(terminalCommands).concat(["open", "date", "echo"]);
  const commandHistory = [];
  let historyIndex = -1;
  let activeTypingTimer = null;

  const appendFormattedText = (el, text) => {
    const tokenRegex = /(https?:\/\/[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|resume\.html)/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        el.append(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      const link = document.createElement("a");
      link.className = "terminal-link";
      if (token === "resume.html") {
        link.href = "resume.html";
      } else if (token.includes("@") && !token.startsWith("http")) {
        link.href = `mailto:${token}`;
      } else {
        link.href = token;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      link.textContent = token;
      el.append(link);
      lastIndex = match.index + token.length;
    }

    if (lastIndex < text.length) {
      el.append(document.createTextNode(text.slice(lastIndex)));
    }
  };

  const typeLines = (lines, className = "terminal-result") => {
    if (!terminalOutput) return;
    if (activeTypingTimer) {
      window.clearTimeout(activeTypingTimer);
      activeTypingTimer = null;
    }

    if (prefersReducedMotion || lines.length > 9) {
      lines.forEach((line) => {
        const p = document.createElement("p");
        p.className = className;
        appendFormattedText(p, line);
        terminalOutput.append(p);
      });
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
      return;
    }

    let lineIdx = 0;
    const renderNextLine = () => {
      if (lineIdx >= lines.length) {
        activeTypingTimer = null;
        return;
      }
      const text = lines[lineIdx];
      const p = document.createElement("p");
      p.className = className;
      terminalOutput.append(p);

      let charIdx = 0;
      const step = Math.max(1, Math.ceil(text.length / 26));
      const typeChar = () => {
        charIdx = Math.min(text.length, charIdx + step);
        p.textContent = text.slice(0, charIdx);
        terminalOutput.scrollTop = terminalOutput.scrollHeight;

        if (charIdx < text.length) {
          activeTypingTimer = window.setTimeout(typeChar, 14);
        } else {
          p.replaceChildren();
          appendFormattedText(p, text);
          lineIdx += 1;
          activeTypingTimer = window.setTimeout(renderNextLine, 45);
        }
      };

      typeChar();
    };

    renderNextLine();
  };

  const runTerminalCommand = (rawInput) => {
    if (!terminalOutput) return;
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    const parts = lower.split(/\s+/);
    const base = parts[0];
    const arg = trimmed.slice(base.length).trim();

    commandHistory.push(trimmed);
    historyIndex = commandHistory.length;

    if (base === "clear") {
      if (activeTypingTimer) {
        window.clearTimeout(activeTypingTimer);
        activeTypingTimer = null;
      }
      terminalOutput.replaceChildren();
      return;
    }

    const cmdLine = document.createElement("p");
    cmdLine.className = "terminal-command";
    cmdLine.textContent = `› ${trimmed}`;
    terminalOutput.append(cmdLine);

    if (base === "date") {
      typeLines([new Date().toString()]);
    } else if (base === "echo") {
      typeLines([arg || ""]);
    } else if (base === "open") {
      const targetKey = arg.toLowerCase().replace(/\/$/, "");
      if (targetKey === "resume.html") {
        window.open("resume.html", "_blank", "noopener,noreferrer");
        typeLines(["Opening resume.html in a new tab..."]);
      } else if (sectionTargets[targetKey]) {
        const el = document.querySelector(sectionTargets[targetKey]);
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
          typeLines([`Navigating to ${sectionTargets[targetKey]}...`]);
        }
      } else {
        typeLines(
          [`Unknown section: "${arg}". Try: ${Object.keys(sectionTargets).join(", ")}`],
          "terminal-error"
        );
      }
    } else if (base === "neofetch") {
      typeLines(terminalCommands.neofetch, "terminal-pre");
    } else if (Object.prototype.hasOwnProperty.call(terminalCommands, lower)) {
      typeLines(terminalCommands[lower]);
    } else {
      typeLines(
        [`Command not found: ${trimmed}. Type help to see available commands.`],
        "terminal-error"
      );
    }

    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  };

  if (terminalForm && terminalInput && terminalOutput) {
    terminalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      runTerminalCommand(terminalInput.value);
      terminalInput.value = "";
    });

    terminalInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") {
        if (!commandHistory.length) return;
        event.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        terminalInput.value = commandHistory[historyIndex];
      } else if (event.key === "ArrowDown") {
        if (!commandHistory.length) return;
        event.preventDefault();
        historyIndex = Math.min(commandHistory.length, historyIndex + 1);
        terminalInput.value = commandHistory[historyIndex] || "";
      } else if (event.key === "Tab") {
        const value = terminalInput.value.trim().toLowerCase();
        if (!value) return;
        const matches = commandNames.filter((cmd) => cmd.startsWith(value));
        if (matches.length === 1) {
          event.preventDefault();
          terminalInput.value = matches[0];
        } else if (matches.length > 1) {
          event.preventDefault();
          const hint = document.createElement("p");
          hint.className = "terminal-boot";
          hint.textContent = `Suggestions: ${matches.join("  ")}`;
          terminalOutput.append(hint);
          terminalOutput.scrollTop = terminalOutput.scrollHeight;
        }
      }
    });

    terminalChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const cmd = chip.dataset.cmd;
        if (!cmd) return;
        runTerminalCommand(cmd);
        terminalInput.value = "";
        terminalInput.focus({ preventScroll: true });
      });
    });
  }
})();
