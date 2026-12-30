/**
 * ============================================================================
 * HOPE'S CHRISTMAS SHOP — EDITORIAL UI OVERHAUL SCRIPT
 * ============================================================================
 * Hydrates dynamic content from window.HCS_CONFIG and powers:
 * - Floating glass nav elevation + active section scrollspy
 * - ELM_Automations-style Circular Ink Reveal mobile menu, SVG scroll/hold
 *   progress rings, tap ripple, haptics, and press-and-hold Quick Actions
 * - Interactive Family Journey Step Explorer (keyboard + button navigation)
 * - Scroll-reveal animations & animated count-up impact stats
 * - On-page Interactive Gift Guide Studio + one-click Copy Shopping List
 * - One-click Copy Address + floating Toast notification system
 * - Accessible focus-trapped modals (Reminder, Eligibility FAQ, Donate, Volunteer)
 */

(function () {
  "use strict";

  const config = window.HCS_CONFIG;
  if (!config) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function mapsUrl(query) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      query
    )}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("site-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast(successMsg);
    } catch (_) {
      showToast("Unable to copy automatically — please select and copy.");
    }
  }

  // ==========================================================================
  // 1. HYDRATE SITE FROM HCS_CONFIG
  // ==========================================================================
  function hydrateFromConfig() {
    const announcementEl = document.getElementById("announcement-text");
    if (announcementEl && config.branding.announcementText) {
      announcementEl.textContent = config.branding.announcementText;
    }

    document.querySelectorAll(".js-brand-logo").forEach((img) => {
      if (config.branding.logoSrc) img.src = config.branding.logoSrc;
      if (img.classList.contains("hero-logo-img") && config.branding.logoAlt) {
        img.alt = config.branding.logoAlt;
      }
    });

    const appLabel = config.program.applicationsOpen
      ? config.program.openButtonLabel
      : config.program.closedButtonLabel;

    document.querySelectorAll(".js-app-status-label").forEach((el) => {
      el.textContent = appLabel;
    });

    const heroAppBtn = document.getElementById("hero-application-btn");
    if (heroAppBtn && config.program.applicationsOpen) {
      heroAppBtn.classList.remove("btn-burgundy");
      heroAppBtn.classList.add("btn-primary");
    }

    // Program Details Board
    const yearTag = document.getElementById("program-year-tag");
    const cardTitle = document.getElementById("program-card-title");
    if (yearTag) yearTag.textContent = `${config.program.year} Season`;
    if (cardTitle) {
      cardTitle.textContent = `${config.program.year} Christmas Assistance Program — Dates and Times`;
    }

    const scheduleList = document.getElementById("schedule-list");
    if (scheduleList && config.program.dates) {
      const { applications, giftSelection, pickup } = config.program.dates;
      const statusBadgeHtml = applications.isClosed
        ? `<button type="button" class="status-pill-closed js-open-reminder" title="Sign up for a ${config.program.nextOpenYear} application reminder">${escapeHtml(
            applications.statusBadge
          )}</button>`
        : `<span class="status-pill-open">${escapeHtml(
            applications.statusBadge || "Open Now"
          )}</span>`;

      scheduleList.innerHTML = `
        <li class="schedule-item">
          <div class="schedule-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </div>
          <div class="schedule-content">
            <div class="schedule-row-top">
              <span class="schedule-label">${escapeHtml(applications.label)}</span>
              ${statusBadgeHtml}
            </div>
            <p class="schedule-date">${escapeHtml(applications.value)}</p>
          </div>
        </li>
        <li class="schedule-item">
          <div class="schedule-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
          <div class="schedule-content">
            <span class="schedule-label">${escapeHtml(giftSelection.label)}</span>
            <p class="schedule-date">${escapeHtml(giftSelection.value)}${
        giftSelection.note ? `, ${escapeHtml(giftSelection.note.toLowerCase())}` : ""
      }</p>
          </div>
        </li>
        <li class="schedule-item">
          <div class="schedule-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </div>
          <div class="schedule-content">
            <span class="schedule-label">${escapeHtml(pickup.label)}</span>
            <p class="schedule-date">${escapeHtml(pickup.value)}${
        pickup.note ? `, ${escapeHtml(pickup.note.toLowerCase())}` : ""
      }</p>
          </div>
        </li>
      `;
    }

    // Location Notice & Hero Showcase Glance
    const locationBox = document.getElementById("location-callout");
    if (locationBox && config.program.locationNotice) {
      const notice = config.program.locationNotice;
      if (!notice.enabled) {
        locationBox.hidden = true;
      } else {
        locationBox.hidden = false;
        const eyebrowEl = document.getElementById("location-eyebrow");
        const reasonEl = document.getElementById("location-reason");
        const venueEl = document.getElementById("location-venue");
        const addrEl = document.getElementById("location-address");
        const dirLink = document.getElementById("location-directions-link");
        const glanceVenue = document.getElementById("hero-glance-venue");
        const glanceAddr = document.getElementById("hero-glance-addr");

        if (eyebrowEl) eyebrowEl.textContent = notice.eyebrow;
        if (reasonEl) reasonEl.textContent = notice.reason;
        if (venueEl) venueEl.textContent = notice.venueName;
        if (addrEl) addrEl.textContent = notice.addressLine;
        if (dirLink) dirLink.href = mapsUrl(notice.mapsQuery || notice.addressLine);
        if (glanceVenue) glanceVenue.textContent = notice.venueName;
        if (glanceAddr) glanceAddr.textContent = notice.addressLine;
      }
    }

    // Contact Details
    const directorEl = document.getElementById("contact-director");
    const phoneEl = document.getElementById("contact-phone");
    const addrEl = document.getElementById("contact-address");
    const copyrightEl = document.getElementById("footer-copyright");

    if (directorEl) directorEl.textContent = config.contact.directorName;
    if (phoneEl) {
      phoneEl.textContent = config.contact.phoneDisplay;
      phoneEl.href = config.contact.phoneHref;
    }
    if (addrEl) {
      addrEl.textContent = config.contact.adminAddress;
      addrEl.href = mapsUrl(config.contact.adminMapsQuery || config.contact.adminAddress);
    }
    if (copyrightEl) {
      copyrightEl.innerHTML = `&copy; ${config.program.year} ${escapeHtml(
        config.branding.name
      )} &middot; ${escapeHtml(config.branding.serviceArea)}. All rights reserved.`;
    }

    document.querySelectorAll(".js-check-payable").forEach((el) => {
      el.textContent = config.contact.checkPayableTo;
    });
    document.querySelectorAll(".js-admin-address-inline").forEach((el) => {
      el.textContent = config.contact.adminAddress;
    });

    renderImpactStats();

    document.querySelectorAll(".gift-guide-mount").forEach((mount) => {
      const scope = mount.dataset.giftGuide || "default";
      renderGiftGuide(mount, scope);
    });

    renderEligibilityFaqs();
  }

  // ==========================================================================
  // 2. INTERACTIVE FAMILY JOURNEY STEP EXPLORER
  // ==========================================================================
  function setupJourneyExplorer() {
    const tabs = Array.from(document.querySelectorAll("[data-journey-step]"));
    const panels = Array.from(document.querySelectorAll(".journey-panel"));
    if (!tabs.length || !panels.length) return;

    function selectStep(stepNum, shouldFocus) {
      tabs.forEach((tab) => {
        const isMatch = tab.dataset.journeyStep === String(stepNum);
        tab.classList.toggle("is-active", isMatch);
        tab.setAttribute("aria-selected", String(isMatch));
        tab.tabIndex = isMatch ? 0 : -1;
        if (isMatch && shouldFocus) tab.focus();
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== `journey-panel-${stepNum}`;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => selectStep(tab.dataset.journeyStep, false));
      tab.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        }
        if (nextIdx !== null) {
          e.preventDefault();
          selectStep(tabs[nextIdx].dataset.journeyStep, true);
        }
      });
    });

    document.querySelectorAll("[data-next-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectStep(btn.dataset.nextStep, false);
      });
    });
  }

  // ==========================================================================
  // 3. COMMUNITY IMPACT STATS & COUNT-UP ANIMATION
  // ==========================================================================
  function renderImpactStats() {
    const grid = document.getElementById("impact-stats-grid");
    if (!grid || !Array.isArray(config.impactStats)) return;

    grid.innerHTML = config.impactStats
      .map(
        (stat, idx) => `
        <article class="stat-card reveal ${
          idx === 1 ? "reveal-delay-1" : idx >= 2 ? "reveal-delay-2" : ""
        }">
          <p
            class="stat-number js-count-up"
            data-target="${Number(stat.value) || 0}"
            data-suffix="${escapeHtml(stat.suffix || "")}"
          >
            ${Number(stat.value || 0).toLocaleString()}${escapeHtml(stat.suffix || "")}
          </p>
          <h3 class="stat-label">${escapeHtml(stat.label)}</h3>
          ${
            stat.detail
              ? `<p class="stat-detail">${escapeHtml(stat.detail)}</p>`
              : ""
          }
        </article>
      `
      )
      .join("");
  }

  function animateCounter(el) {
    if (el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const target = parseInt(el.dataset.target || "0", 10);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion || target <= 0) {
      el.textContent = `${target.toLocaleString()}${suffix}`;
      return;
    }

    const duration = 1250;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = `${current.toLocaleString()}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toLocaleString()}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  // ==========================================================================
  // 4. INTERACTIVE GIFT GUIDE TABS (STUDIO + DONATE MODAL)
  // ==========================================================================
  function renderGiftGuide(container, scope) {
    const groups = config.giftGuide || [];
    if (!groups.length) return;

    const tabsHtml = groups
      .map(
        (group, idx) => `
        <button
          type="button"
          class="gift-tab-btn"
          role="tab"
          id="gift-tab-${scope}-${group.id}"
          aria-selected="${idx === 0 ? "true" : "false"}"
          aria-controls="gift-panel-${scope}-${group.id}"
          tabindex="${idx === 0 ? "0" : "-1"}"
          data-group-id="${escapeHtml(group.id)}"
        >
          ${escapeHtml(group.label)}
        </button>
      `
      )
      .join("");

    const panelsHtml = groups
      .map(
        (group, idx) => `
        <div
          class="gift-tab-panel"
          role="tabpanel"
          id="gift-panel-${scope}-${group.id}"
          aria-labelledby="gift-tab-${scope}-${group.id}"
          ${idx === 0 ? "" : "hidden"}
        >
          <p class="gift-panel-tagline">${escapeHtml(group.tagline)}</p>
          ${
            group.highlight
              ? `<div class="gift-high-need-banner">
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M12 2l2.6 5.26 5.8.84-4.2 4.1.99 5.78L12 15.25l-5.19 2.73.99-5.78-4.2-4.1 5.8-.84L12 2z"/>
                  </svg>
                  <span>${escapeHtml(group.highlight)}</span>
                </div>`
              : ""
          }
          <ul class="gift-ideas-grid">
            ${group.items
              .map(
                (item) => `
              <li class="gift-idea-item">
                <span class="gift-idea-cat">${escapeHtml(item.category)}</span>
                <span class="gift-idea-name">${escapeHtml(item.title)}</span>
              </li>
            `
              )
              .join("")}
          </ul>
        </div>
      `
      )
      .join("");

    container.innerHTML = `
      <div class="gift-tabs-list" role="tablist" aria-label="Gift ideas by age group">
        ${tabsHtml}
      </div>
      <div class="gift-panels-wrap">
        ${panelsHtml}
      </div>
    `;

    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

    function activateTab(tab) {
      tabs.forEach((t) => {
        const isTarget = t === tab;
        t.setAttribute("aria-selected", String(isTarget));
        t.tabIndex = isTarget ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== tab.getAttribute("aria-controls");
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (e) => {
        let nextIndex = null;
        if (e.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (e.key === "ArrowLeft")
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIndex = 0;
        else if (e.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex]);
          tabs[nextIndex].focus();
        }
      });
    });
  }

  // ==========================================================================
  // 5. ELIGIBILITY FAQ ACCORDION
  // ==========================================================================
  function renderEligibilityFaqs() {
    const list = document.getElementById("eligibility-faq-list");
    if (!list || !Array.isArray(config.eligibilityFaqs)) return;

    list.innerHTML = config.eligibilityFaqs
      .map(
        (faq, idx) => `
        <div class="faq-item">
          <button
            type="button"
            class="faq-trigger"
            id="faq-btn-${idx}"
            aria-expanded="${idx === 0 ? "true" : "false"}"
            aria-controls="faq-panel-${idx}"
          >
            <span>${escapeHtml(faq.question)}</span>
            <svg class="faq-chevron" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 9l6 6 6-6"
              />
            </svg>
          </button>
          <div
            class="faq-panel"
            id="faq-panel-${idx}"
            role="region"
            aria-labelledby="faq-btn-${idx}"
            ${idx === 0 ? "" : "hidden"}
          >
            <p>${escapeHtml(faq.answer)}</p>
          </div>
        </div>
      `
      )
      .join("");

    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-trigger");
      if (!btn) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  }

  // ==========================================================================
  // 6. SCROLL REVEAL, COUNT-UP OBSERVER & STICKY NAV SCROLLSPY
  // ==========================================================================
  function setupScrollBehaviors() {
    const siteNav = document.getElementById("site-nav");
    const onScroll = () => {
      if (siteNav) {
        siteNav.classList.toggle("is-scrolled", window.scrollY > 18);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const revealEls = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }

    const counterEls = document.querySelectorAll(".js-count-up");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counterEls.forEach((el) => animateCounter(el));
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      counterEls.forEach((el) => counterObserver.observe(el));
    }

    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href");
        return id && id.startsWith("#") ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    function setActiveNav(activeId) {
      navLinks.forEach((link) => {
        link.classList.toggle(
          "is-active",
          activeId !== null && link.getAttribute("href") === activeId
        );
      });
    }

    if (sections.length) {
      const updateActiveOnScroll = () => {
        const scrollPos = window.scrollY;
        const nearBottom =
          window.innerHeight + scrollPos >= document.documentElement.scrollHeight - 40;

        if (nearBottom) {
          setActiveNav("#contact");
          return;
        }

        const threshold = scrollPos + 170;
        let currentId = null;
        sections.forEach((sec) => {
          if (sec.offsetTop <= threshold) {
            currentId = `#${sec.id}`;
          }
        });
        setActiveNav(currentId);
      };

      window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
      updateActiveOnScroll();
    }
  }

  // ==========================================================================
  // 7. MOBILE MENU: CIRCULAR INK REVEAL, LONG-PRESS QUICK ACTIONS,
  //    SCROLL-PROGRESS RING, SCROLLSPY & HAPTICS (ELM_Automations style)
  // ==========================================================================
  function setupMobileMenu() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const overlay = document.getElementById("mobile-menu-overlay");
    const menuScrollRing = document.getElementById("menu-scroll-ring");
    const menuHoldRing = document.getElementById("menu-hold-ring");
    const qaBackdrop = document.getElementById("quick-actions-backdrop");
    const qaMenu = document.getElementById("quick-actions-menu");
    const qaCloseBtn = document.getElementById("qa-close-btn");

    if (!menuBtn || !overlay) return;

    let ringLen = 162;

    function triggerHaptic(pattern) {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate(pattern);
        } catch (_) {}
      }
    }

    function updateInkOrigin() {
      const rect = menuBtn.getBoundingClientRect();
      const cx = Math.round(rect.left + rect.width / 2);
      const cy = Math.round(rect.top + rect.height / 2);
      overlay.style.setProperty("--ink-x", `${cx}px`);
      overlay.style.setProperty("--ink-y", `${cy}px`);
    }

    function closeQuickActions() {
      if (qaMenu) {
        qaMenu.classList.remove("open");
        qaMenu.setAttribute("aria-hidden", "true");
      }
      if (qaBackdrop) {
        qaBackdrop.classList.remove("open");
        qaBackdrop.setAttribute("aria-hidden", "true");
      }
    }

    function openQuickActions() {
      closeMenu();
      if (qaBackdrop) {
        qaBackdrop.classList.add("open");
        qaBackdrop.setAttribute("aria-hidden", "false");
      }
      if (qaMenu) {
        qaMenu.classList.add("open");
        qaMenu.setAttribute("aria-hidden", "false");
      }
    }

    const spySectionIds = [
      "mission",
      "for-families",
      "eligibility",
      "community",
      "get-involved",
      "contact",
    ];

    function updateMobileScrollSpy() {
      const scrollPos = window.scrollY;
      const nearBottom =
        window.innerHeight + scrollPos >= document.documentElement.scrollHeight - 40;
      let currentId = nearBottom ? "contact" : "";

      if (!currentId) {
        const threshold = scrollPos + 180;
        let bestTop = -Infinity;
        spySectionIds.forEach((id) => {
          const sec = document.getElementById(id);
          if (sec && sec.offsetTop <= threshold && sec.offsetTop >= bestTop) {
            bestTop = sec.offsetTop;
            currentId = id;
          }
        });
      }

      overlay.querySelectorAll(".mobile-nav-link").forEach((link) => {
        const secId = link.getAttribute("data-section");
        link.classList.toggle("is-active", Boolean(currentId) && secId === currentId);
      });
    }

    function updateScrollRing() {
      if (!menuScrollRing) return;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      menuScrollRing.style.strokeDashoffset = String(ringLen * (1 - progress));
    }

    function spawnMenuRipple(e) {
      const clip = menuBtn.querySelector(".menu-ripple-clip");
      if (!clip) return;
      const rect = menuBtn.getBoundingClientRect();
      const x =
        e && typeof e.clientX === "number" ? e.clientX - rect.left : rect.width / 2;
      const y =
        e && typeof e.clientY === "number" ? e.clientY - rect.top : rect.height / 2;
      const ripple = document.createElement("span");
      ripple.className = "menu-ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      clip.appendChild(ripple);
      setTimeout(() => ripple.remove(), 560);
    }

    function isOpen() {
      return overlay.classList.contains("open");
    }

    function openMenu() {
      closeQuickActions();
      updateInkOrigin();
      updateMobileScrollSpy();
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      menuBtn.classList.add("is-open");
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Close navigation menu");
      document.body.classList.add("mobile-menu-open");
    }

    function closeMenu(options = { restoreFocus: false }) {
      updateInkOrigin();
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      menuBtn.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute(
        "aria-label",
        "Toggle navigation menu (press and hold for quick actions)"
      );
      document.body.classList.remove("mobile-menu-open");
      if (options.restoreFocus) {
        menuBtn.focus();
      }
    }

    if (menuScrollRing && typeof menuScrollRing.getTotalLength === "function") {
      try {
        const measured = menuScrollRing.getTotalLength();
        if (measured > 0) {
          ringLen = measured;
          menuBtn.style.setProperty("--ring-len", String(ringLen));
        }
      } catch (_) {}
    }

    let scrollTicking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          updateScrollRing();
          updateMobileScrollSpy();
          scrollTicking = false;
        });
      },
      { passive: true }
    );
    updateScrollRing();
    updateMobileScrollSpy();

    let holdTimer = null;
    let holdTriggered = false;
    let startX = 0;
    let startY = 0;

    function cancelHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      menuBtn.classList.remove("is-holding");
      menuBtn.classList.remove("is-pressed");
    }

    menuBtn.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      holdTriggered = false;
      startX = e.clientX;
      startY = e.clientY;
      menuBtn.classList.add("is-pressed");
      spawnMenuRipple(e);
      triggerHaptic(10);

      if (!isOpen()) {
        menuBtn.classList.remove("is-holding");
        if (menuHoldRing) void menuHoldRing.getBoundingClientRect();
        menuBtn.classList.add("is-holding");
        holdTimer = setTimeout(() => {
          holdTimer = null;
          holdTriggered = true;
          menuBtn.classList.remove("is-holding");
          menuBtn.classList.remove("is-pressed");
          triggerHaptic([18, 28, 18]);
          openQuickActions();
        }, 420);
      }
    });

    menuBtn.addEventListener("pointermove", (e) => {
      if (!holdTimer) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 14) {
        cancelHold();
      }
    });

    menuBtn.addEventListener("pointerup", () => {
      cancelHold();
      if (holdTriggered) setTimeout(() => (holdTriggered = false), 120);
    });

    menuBtn.addEventListener("pointercancel", () => {
      cancelHold();
      if (holdTriggered) setTimeout(() => (holdTriggered = false), 120);
    });

    menuBtn.addEventListener("pointerleave", cancelHold);
    menuBtn.addEventListener("contextmenu", (e) => e.preventDefault());

    menuBtn.addEventListener("click", (e) => {
      if (holdTriggered) {
        holdTriggered = false;
        e.preventDefault();
        return;
      }
      if (qaMenu && qaMenu.classList.contains("open")) {
        closeQuickActions();
        return;
      }
      if (isOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    overlay.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        triggerHaptic(8);
        closeMenu();
      });
    });

    overlay.querySelectorAll("[data-open-modal], .js-open-reminder").forEach((btn) => {
      btn.addEventListener("click", () => closeMenu());
    });

    if (qaBackdrop) qaBackdrop.addEventListener("click", closeQuickActions);
    if (qaCloseBtn) qaCloseBtn.addEventListener("click", closeQuickActions);
    if (qaMenu) {
      qaMenu.querySelectorAll(".qa-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          triggerHaptic(8);
          closeQuickActions();
        });
      });
    }

    const brandLink = document.querySelector(".brand-link");
    if (brandLink) {
      brandLink.addEventListener("click", () => {
        if (isOpen()) closeMenu();
        closeQuickActions();
      });
    }

    const navDonateBtn = document.querySelector(".btn-nav-donate");
    if (navDonateBtn) {
      navDonateBtn.addEventListener("click", () => {
        if (isOpen()) closeMenu();
        closeQuickActions();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (qaMenu && qaMenu.classList.contains("open")) {
          e.preventDefault();
          closeQuickActions();
          menuBtn.focus();
        } else if (isOpen()) {
          e.preventDefault();
          closeMenu({ restoreFocus: true });
        }
      }
    });

    if (window.matchMedia) {
      const desktopMq = window.matchMedia("(min-width: 1081px)");
      const handleDesktopResize = (ev) => {
        if (ev.matches) {
          closeMenu();
          closeQuickActions();
        }
      };
      if (desktopMq.addEventListener) {
        desktopMq.addEventListener("change", handleDesktopResize);
      }
    }
  }

  // ==========================================================================
  // 8. ACCESSIBLE MODAL MANAGER
  // ==========================================================================
  let activeModal = null;
  let lastFocusedTrigger = null;

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function resetModalViews(modal) {
    const formView = modal.querySelector("[data-form-view]");
    const successView = modal.querySelector("[data-success-view]");
    if (formView && successView) {
      formView.hidden = false;
      successView.hidden = true;
    }
    modal.querySelectorAll(".form-error").forEach((err) => {
      err.hidden = true;
      err.textContent = "";
    });
  }

  function openModal(modalId, triggerEl) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    if (activeModal && activeModal !== modal) {
      closeModal(activeModal, { restoreFocus: false });
    }

    lastFocusedTrigger = triggerEl || document.activeElement;
    resetModalViews(modal);

    modal.hidden = false;
    document.body.classList.add("modal-open");
    activeModal = modal;

    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      const focusables = getFocusableElements(modal);
      if (focusables.length) focusables[0].focus();
    });
  }

  function closeModal(modal, options = { restoreFocus: true }) {
    const target = modal || activeModal;
    if (!target) return;

    target.classList.remove("is-open");
    document.body.classList.remove("modal-open");

    setTimeout(() => {
      if (!target.classList.contains("is-open")) {
        target.hidden = true;
      }
    }, 200);

    if (activeModal === target) activeModal = null;

    if (
      options.restoreFocus &&
      lastFocusedTrigger &&
      typeof lastFocusedTrigger.focus === "function"
    ) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  document.addEventListener("keydown", (e) => {
    if (!activeModal) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeModal(activeModal);
      return;
    }

    if (e.key === "Tab") {
      const focusables = getFocusableElements(activeModal);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ==========================================================================
  // 9. VOLUNTEER / PARTNER MODE, COPY TOOLS & FORM SUBMISSIONS
  // ==========================================================================
  function setVolunteerMode(mode) {
    const normalized = mode === "partner" ? "partner" : "volunteer";
    const typeInput = document.getElementById("volunteer-type-input");
    const orgLabel = document.getElementById("vol-org-label");
    const submitBtn = document.getElementById("volunteer-submit-btn");
    const eyebrow = document.getElementById("volunteer-modal-eyebrow");
    const driveCheckbox = document.querySelector(
      '#volunteer-form input[value="Host a Gift Drive"]'
    );

    if (typeInput) typeInput.value = normalized;
    if (orgLabel) {
      orgLabel.textContent =
        normalized === "partner"
          ? "Church, School, Civic Group, or Business"
          : "Church, School, or Group (Optional)";
    }
    if (submitBtn) {
      submitBtn.textContent =
        normalized === "partner"
          ? "Submit Partner Inquiry"
          : "Submit Volunteer Interest";
    }
    if (eyebrow) {
      eyebrow.textContent =
        normalized === "partner" ? "COMMUNITY PARTNERSHIPS" : "SERVE OUR COMMUNITY";
    }

    document.querySelectorAll("[data-mode-choice]").forEach((btn) => {
      const isMatch = btn.dataset.modeChoice === normalized;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-checked", String(isMatch));
    });

    if (driveCheckbox && normalized === "partner") {
      driveCheckbox.checked = true;
    }
  }

  async function postOptionalEndpoint(specificUrl, payload, submitBtn) {
    const url = specificUrl || (config.links && config.links.googleAppsScriptUrl) || "";
    if (!url) return { ok: true, localOnly: true };

    const originalLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving...";
    }

    try {
      // Use text/plain so Google Apps Script Web Apps accept the POST without
      // triggering a blocked CORS preflight OPTIONS request.
      const isGoogleScript = url.includes("script.google.com");
      const res = await fetch(url, {
        method: "POST",
        headers: isGoogleScript
          ? { "Content-Type": "text/plain;charset=utf-8" }
          : { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      let data = null;
      try {
        data = await res.json();
      } catch (_) {}
      return { ok: res.ok, data };
    } catch (_) {
      // Gracefully keep UI confirmation if offline or opaque redirect
      return { ok: true, fallback: true };
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  }

  function setupInteractions() {
    document.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-modal]");
      if (openBtn) {
        const modalId = openBtn.dataset.openModal;
        if (modalId === "volunteer-modal") {
          setVolunteerMode(openBtn.dataset.volunteerMode || "volunteer");
        }
        openModal(modalId, openBtn);
        return;
      }

      const switchBtn = e.target.closest("[data-switch-modal]");
      if (switchBtn) {
        const targetId = switchBtn.dataset.switchModal;
        if (targetId === "volunteer-modal") {
          setVolunteerMode(switchBtn.dataset.volunteerMode || "partner");
        }
        openModal(targetId, lastFocusedTrigger);
        return;
      }

      const reminderBtn = e.target.closest(".js-open-reminder");
      if (reminderBtn) {
        if (config.program.applicationsOpen && config.program.applicationUrl) {
          window.open(config.program.applicationUrl, "_blank", "noopener,noreferrer");
        } else {
          openModal("reminder-modal", reminderBtn);
        }
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.closest(".modal-overlay"));
        return;
      }

      if (e.target.classList.contains("modal-overlay")) {
        closeModal(e.target);
      }
    });

    // Copy 2026 Location Address
    const copyLocBtn = document.getElementById("copy-location-btn");
    if (copyLocBtn && config.program.locationNotice) {
      copyLocBtn.addEventListener("click", () => {
        const text = `${config.program.locationNotice.venueName}, ${config.program.locationNotice.addressLine}`;
        copyToClipboard(text, "Copied 2026 shopping & pickup address!");
      });
    }

    // Copy Active Gift List from On-Page Studio
    const copyGiftBtn = document.getElementById("copy-gift-list-btn");
    if (copyGiftBtn) {
      copyGiftBtn.addEventListener("click", () => {
        const studio = document.querySelector('[data-gift-guide="studio"]');
        const activeTab = studio ? studio.querySelector('[role="tab"][aria-selected="true"]') : null;
        const groupId = activeTab ? activeTab.dataset.groupId : null;
        const group = (config.giftGuide || []).find((g) => g.id === groupId) || config.giftGuide[0];
        if (!group) return;

        const lines = [
          `Hope's Christmas Shop — Gift Ideas (${group.label})`,
          `All gifts should be new and unwrapped.`,
          "",
          ...group.items.map((item) => `• ${item.title} (${item.category})`),
        ];
        copyToClipboard(lines.join("\n"), `Copied ${group.label} shopping list!`);
      });
    }

    // Donate online button
    const donateOnlineBtn = document.getElementById("donate-online-btn");
    const donateMailDetails = document.getElementById("donate-mail-details");
    if (donateOnlineBtn) {
      donateOnlineBtn.addEventListener("click", () => {
        if (config.links.donateUrl) {
          window.open(config.links.donateUrl, "_blank", "noopener,noreferrer");
        } else if (donateMailDetails) {
          donateMailDetails.hidden = !donateMailDetails.hidden;
        }
      });
    }

    // Volunteer / Partner mode switch
    document.querySelectorAll("[data-mode-choice]").forEach((btn) => {
      btn.addEventListener("click", () => setVolunteerMode(btn.dataset.modeChoice));
    });

    // FORM 1: 2027 Reminder
    const reminderForm = document.getElementById("reminder-form");
    if (reminderForm) {
      reminderForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errorEl = document.getElementById("reminder-error");
        const name = reminderForm.name.value.trim();
        const email = reminderForm.email.value.trim();
        const phone = reminderForm.phone.value.trim();
        const childrenCount = reminderForm.childrenCount.value;

        if (!name) {
          errorEl.textContent = "Please enter your name.";
          errorEl.hidden = false;
          reminderForm.name.focus();
          return;
        }
        if (!email && !phone) {
          errorEl.textContent =
            "Please enter an email address or a mobile phone number so we can notify you.";
          errorEl.hidden = false;
          reminderForm.email.focus();
          return;
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errorEl.textContent = "Please enter a valid email address.";
          errorEl.hidden = false;
          reminderForm.email.focus();
          return;
        }

        errorEl.hidden = true;
        const submitBtn = reminderForm.querySelector('button[type="submit"]');
        await postOptionalEndpoint(
          config.links.reminderFormEndpoint,
          {
            type: "2027_reminder",
            name,
            email,
            phone,
            childrenCount,
            submittedAt: new Date().toISOString(),
          },
          submitBtn
        );

        const contactSummary = [email, phone].filter(Boolean).join(" and ");
        const modal = document.getElementById("reminder-modal");
        document.getElementById(
          "reminder-success-msg"
        ).textContent = `Thank you, ${name}! We’ve recorded your reminder request for ${contactSummary} and will reach out when ${config.program.nextOpenYear} applications open.`;

        modal.querySelector("[data-form-view]").hidden = true;
        modal.querySelector("[data-success-view]").hidden = false;
        reminderForm.reset();
      });
    }

    // FORM 2: Eligibility Question
    const eligForm = document.getElementById("eligibility-form");
    if (eligForm) {
      eligForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errorEl = document.getElementById("eligibility-error");
        const name = eligForm.name.value.trim();
        const contact = eligForm.contact.value.trim();
        const question = eligForm.question.value.trim();

        if (!name || !contact || !question) {
          errorEl.textContent =
            "Please fill in your name, phone or email, and your question.";
          errorEl.hidden = false;
          return;
        }

        errorEl.hidden = true;
        const submitBtn = eligForm.querySelector('button[type="submit"]');
        await postOptionalEndpoint(
          config.links.eligibilityFormEndpoint,
          {
            type: "eligibility_question",
            name,
            contact,
            question,
            submittedAt: new Date().toISOString(),
          },
          submitBtn
        );

        const box = eligForm.closest(".eligibility-question-box");
        document.getElementById(
          "eligibility-success-msg"
        ).textContent = `Thank you, ${name}. Your question has been noted — our team will follow up at ${contact}. For faster answers, you can also call ${config.contact.directorName} at ${config.contact.phoneDisplay}.`;

        box.querySelector("[data-form-view]").hidden = true;
        box.querySelector("[data-success-view]").hidden = false;
        eligForm.reset();
      });
    }

    // FORM 3: Volunteer / Partner
    const volunteerForm = document.getElementById("volunteer-form");
    if (volunteerForm) {
      volunteerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errorEl = document.getElementById("volunteer-error");
        const name = volunteerForm.name.value.trim();
        const email = volunteerForm.email.value.trim();
        const phone = volunteerForm.phone.value.trim();
        const organization = volunteerForm.organization.value.trim();
        const notes = volunteerForm.notes.value.trim();
        const involvementType = volunteerForm.involvementType.value;
        const selectedRoles = Array.from(
          volunteerForm.querySelectorAll('input[name="roles"]:checked')
        ).map((input) => input.value);

        if (!name) {
          errorEl.textContent = "Please enter your name.";
          errorEl.hidden = false;
          volunteerForm.name.focus();
          return;
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errorEl.textContent = "Please enter a valid email address.";
          errorEl.hidden = false;
          volunteerForm.email.focus();
          return;
        }
        if (selectedRoles.length === 0) {
          errorEl.textContent = "Please select at least one way you would like to help.";
          errorEl.hidden = false;
          return;
        }

        errorEl.hidden = true;
        const submitBtn = volunteerForm.querySelector('button[type="submit"]');
        await postOptionalEndpoint(
          config.links.volunteerFormEndpoint,
          {
            type: involvementType,
            name,
            organization,
            email,
            phone,
            roles: selectedRoles,
            notes,
            submittedAt: new Date().toISOString(),
          },
          submitBtn
        );

        const modal = document.getElementById("volunteer-modal");
        const roleList = selectedRoles.join(", ");
        const orgNote = organization ? ` (${organization})` : "";
        document.getElementById(
          "volunteer-success-msg"
        ).textContent = `Thank you, ${name}${orgNote}! We’ve received your interest in: ${roleList}. Our team will follow up at ${email} with upcoming dates and details.`;

        modal.querySelector("[data-form-view]").hidden = true;
        modal.querySelector("[data-success-view]").hidden = false;
        volunteerForm.reset();
        setVolunteerMode("volunteer");
      });
    }
  }

  // Initialize
  hydrateFromConfig();
  setupJourneyExplorer();
  setupScrollBehaviors();
  setupMobileMenu();
  setupInteractions();
})();
