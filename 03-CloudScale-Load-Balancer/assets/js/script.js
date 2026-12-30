/* ==========================================================================
   CloudScale — Interactive UI & Architecture Flow Controller
   Pure vanilla JS (zero external libraries)
   ========================================================================== */

(function () {
  "use strict";

  // 1. Sticky Header State & Mobile Navigation
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 20);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav.classList.toggle("is-open", !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
        navToggle.focus();
      }
    });
  }

  // Highlight active section link on scroll
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = sections[0]?.id || "home";
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", () => {
    updateHeaderState();
    updateActiveNav();
  }, { passive: true });

  updateHeaderState();
  updateActiveNav();

  // 2. Hero ALB Round-Robin Request Simulator
  const simBtn = document.getElementById("sim-send-btn");
  const simNode1 = document.getElementById("sim-node-1");
  const simNode2 = document.getElementById("sim-node-2");
  const simCount1 = document.getElementById("sim-count-1");
  const simCount2 = document.getElementById("sim-count-2");
  const simTargetLabel = document.getElementById("sim-target-label");
  const simTotalLabel = document.getElementById("sim-total-label");

  if (simBtn && simNode1 && simNode2) {
    let total = 1;
    let hits1 = 1;
    let hits2 = 0;

    simBtn.addEventListener("click", () => {
      total += 1;
      const toNode1 = total % 2 === 1;

      if (toNode1) {
        hits1 += 1;
        simNode1.classList.add("is-active");
        simNode2.classList.remove("is-active");
        if (simTargetLabel) simTargetLabel.textContent = "Served by EC2 Instance 1 (AZ-a)";
      } else {
        hits2 += 1;
        simNode2.classList.add("is-active");
        simNode1.classList.remove("is-active");
        if (simTargetLabel) simTargetLabel.textContent = "Served by EC2 Instance 2 (AZ-b)";
      }

      if (simCount1) simCount1.textContent = `${hits1} ${hits1 === 1 ? "hit" : "hits"}`;
      if (simCount2) simCount2.textContent = `${hits2} ${hits2 === 1 ? "hit" : "hits"}`;
      if (simTotalLabel) simTotalLabel.textContent = `Requests: ${total}`;
    });
  }

  // 3. Architecture Diagram Interactive Flow Inspector
  const stepDetails = {
    1: {
      badge: "Step 1 of 7",
      title: "Client / Web Browser",
      desc: "A visitor opens CloudScale in a web browser, initiating an HTTP request over TCP port 80 toward the public Application Load Balancer DNS name."
    },
    2: {
      badge: "Step 2 of 7",
      title: "Internet & Internet Gateway",
      desc: "Traffic travels across the public Internet and enters the AWS VPC boundary through the attached Internet Gateway (IGW) using the public subnet route table."
    },
    3: {
      badge: "Step 3 of 7",
      title: "ALB Security Group (alb-sg)",
      desc: "The ALB Security Group evaluates inbound traffic rules. For this public HTTP demonstration, TCP port 80 is permitted from 0.0.0.0/0."
    },
    4: {
      badge: "Step 4 of 7",
      title: "Application Load Balancer (ALB)",
      desc: "The ALB receives the allowed HTTP request on its port 80 listener and applies Layer 7 forwarding rules to route it to the registered Target Group."
    },
    5: {
      badge: "Step 5 of 7",
      title: "Target Group & Health Checks",
      desc: "The Target Group contains both EC2 instances and performs periodic HTTP port 80 health checks. Only healthy instances receive live traffic through the EC2 Security Group (alb-sg only)."
    },
    6: {
      badge: "Step 6 of 7",
      title: "EC2 Instance 1 (AZ-a / Public Subnet 1)",
      desc: "Runs Red Hat Enterprise Linux 10 (RHEL 10) and Apache HTTP Server (httpd). Accepts HTTP TCP 80 exclusively from the ALB Security Group and serves identical website content."
    },
    7: {
      badge: "Step 7 of 7",
      title: "EC2 Instance 2 (AZ-b / Public Subnet 2)",
      desc: "Runs Red Hat Enterprise Linux 10 (RHEL 10) and Apache HTTP Server (httpd) in a second Availability Zone, providing redundancy while serving identical website content."
    }
  };

  const archNodes = Array.from(document.querySelectorAll(".arch-node[data-step]"));
  const inspectorStep = document.getElementById("inspector-step");
  const inspectorTitle = document.getElementById("inspector-title");
  const inspectorDesc = document.getElementById("inspector-desc");
  const playBtn = document.getElementById("play-flow-btn");
  const resetBtn = document.getElementById("reset-flow-btn");

  let flowTimer = null;

  function highlightStep(stepNum) {
    const info = stepDetails[stepNum];
    if (!info) return;

    archNodes.forEach((node) => {
      node.classList.toggle("is-highlighted", Number(node.dataset.step) === stepNum);
    });

    if (inspectorStep) inspectorStep.textContent = info.badge;
    if (inspectorTitle) inspectorTitle.textContent = info.title;
    if (inspectorDesc) inspectorDesc.textContent = info.desc;
  }

  function stopFlowAnimation() {
    if (flowTimer !== null) {
      window.clearInterval(flowTimer);
      flowTimer = null;
    }
    if (playBtn) {
      playBtn.disabled = false;
      playBtn.textContent = "Animate Request Flow";
    }
  }

  archNodes.forEach((node) => {
    node.addEventListener("click", () => {
      stopFlowAnimation();
      highlightStep(Number(node.dataset.step));
    });
  });

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      stopFlowAnimation();
      let current = 1;
      playBtn.disabled = true;
      playBtn.textContent = "Tracing Flow...";
      highlightStep(current);

      flowTimer = window.setInterval(() => {
        current += 1;
        if (current > 7) {
          stopFlowAnimation();
          return;
        }
        highlightStep(current);
      }, 1300);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      stopFlowAnimation();
      archNodes.forEach((node) => node.classList.remove("is-highlighted"));
      highlightStep(1);
    });
  }

  // 4. Subtle Scroll Reveal Animations
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
})();
