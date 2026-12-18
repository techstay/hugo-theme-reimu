type MotionKeyframes = {
  opacity?: [number, number];
  y?: [number, number];
  x?: [number, number];
  scale?: [number, number];
  rotate?: [number, number];
};

type MotionOptions = {
  duration?: number;
  delay?: number;
  ease?: [number, number, number, number];
  type?: "spring";
  stiffness?: number;
  damping?: number;
  mass?: number;
  opacity?: {
    duration: number;
    delay?: number;
    ease?: [number, number, number, number] | string;
  };
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_OUT_QUINT: [number, number, number, number] = [0.22, 1, 0.36, 1];

let activeCleanups: Array<() => void> = [];
let pendingLoaderTimer: number | null = null;
let pendingLoaderHandler: (() => void) | null = null;

function clearPendingLoaderWait() {
  if (pendingLoaderTimer !== null) {
    window.clearTimeout(pendingLoaderTimer);
    pendingLoaderTimer = null;
  }
  if (pendingLoaderHandler) {
    window.removeEventListener("reimu:loader:hidden", pendingLoaderHandler);
    pendingLoaderHandler = null;
  }
}

function clearInlineMotionStyles(el: HTMLElement) {
  el.style.removeProperty("opacity");
  el.style.removeProperty("transform");
}

function unlockMotionElement(el: HTMLElement) {
  delete el.dataset.motionAnimating;
}

function revealImmediately(elements: NodeListOf<HTMLElement>) {
  elements.forEach((el) => {
    el.dataset.motionDone = "true";
    unlockMotionElement(el);
    clearInlineMotionStyles(el);
    el.querySelectorAll<HTMLElement>(
      ".post-categories-wrap, .friend-item-wrap, .archive-article, .sidebar-author img, .sidebar-author-name, .sidebar-description, .sidebar-state > *, .sidebar-social-icon, .sidebar-menu-link-wrap",
    ).forEach((child) => {
      child.dataset.motionDone = "true";
      unlockMotionElement(child);
      clearInlineMotionStyles(child);
    });
  });
}

function animateCountUp(el: HTMLElement, delayMs: number) {
  const raw = (el.textContent || "").trim();
  const target = Number.parseInt(raw, 10);
  if (!Number.isFinite(target) || target <= 0) return;

  const duration = Math.min(720, Math.max(420, target * 16));
  const startTimer = window.setTimeout(() => {
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out for crisp arrival.
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = raw;
      }
    };
    el.textContent = "0";
    requestAnimationFrame(tick);
  }, delayMs);

  activeCleanups.push(() => {
    window.clearTimeout(startTimer);
    el.textContent = raw;
  });
}

function runMotionAnimation(
  motionLib: NonNullable<Window["Motion"]>,
  el: HTMLElement,
  keyframes: MotionKeyframes,
  options: MotionOptions,
) {
  // Lock CSS transitions during Motion playback and cleanup so hover/theme
  // transitions can never intercept Motion's initial or final inline styles.
  el.dataset.motionAnimating = "true";

  let cancelled = false;
  let raf1: number | null = null;
  let raf2: number | null = null;

  const controls = motionLib.animate(el, keyframes, options);

  const finalize = () => {
    if (cancelled) return;
    // Wait one frame after Motion commits final inline styles, strip them while
    // transitions are still locked, then unlock on the following frame.
    raf1 = requestAnimationFrame(() => {
      raf1 = null;
      if (cancelled) return;
      clearInlineMotionStyles(el);
      raf2 = requestAnimationFrame(() => {
        raf2 = null;
        if (cancelled) return;
        unlockMotionElement(el);
      });
    });
  };

  activeCleanups.push(() => {
    cancelled = true;
    if (raf1 !== null) cancelAnimationFrame(raf1);
    if (raf2 !== null) cancelAnimationFrame(raf2);
    clearInlineMotionStyles(el);
    unlockMotionElement(el);
  });

  if (controls?.finished?.then) {
    controls.finished.then(finalize, finalize);
  } else if (controls?.then) {
    controls.then(finalize, finalize);
  } else {
    finalize();
  }
}

function animateSidebarCard(
  motionLib: NonNullable<Window["Motion"]>,
  sidebarWrap: HTMLElement,
) {
  sidebarWrap.dataset.motionDone = "true";
  sidebarWrap.style.opacity = "0";
  runMotionAnimation(
    motionLib,
    sidebarWrap,
    { opacity: [0, 1], y: [24, 0] },
    { duration: 0.5, ease: EASE_OUT_QUINT },
  );

  const avatar = sidebarWrap.querySelector<HTMLElement>(".sidebar-author img");
  if (avatar) {
    avatar.dataset.motionDone = "true";
    avatar.style.opacity = "0";
    runMotionAnimation(
      motionLib,
      avatar,
      { opacity: [0, 1], scale: [0.76, 1], rotate: [-8, 0] },
      {
        type: "spring",
        stiffness: 260,
        damping: 18,
        mass: 0.9,
        delay: 0.08,
        opacity: { duration: 0.34, delay: 0.08, ease: "easeOut" },
      },
    );
  }

  const authorLines = sidebarWrap.querySelectorAll<HTMLElement>(
    ".sidebar-author-name, .sidebar-description",
  );
  authorLines.forEach((line, idx) => {
    line.dataset.motionDone = "true";
    line.style.opacity = "0";
    runMotionAnimation(
      motionLib,
      line,
      { opacity: [0, 1], y: [12, 0] },
      { duration: 0.45, delay: 0.14 + idx * 0.06, ease: EASE_OUT_EXPO },
    );
  });

  const statCols = sidebarWrap.querySelectorAll<HTMLElement>(
    ".sidebar-state > div, .sidebar-state > a",
  );
  statCols.forEach((col, idx) => {
    col.dataset.motionDone = "true";
    col.style.opacity = "0";
    const delay = 0.2 + idx * 0.06;
    runMotionAnimation(
      motionLib,
      col,
      { opacity: [0, 1], y: [14, 0], scale: [0.94, 1] },
      { duration: 0.46, delay, ease: EASE_OUT_EXPO },
    );
    const numEl = col.querySelector<HTMLElement>(".sidebar-state-number");
    if (numEl) {
      animateCountUp(numEl, Math.round(delay * 1000));
    }
  });

  const socialIcons = sidebarWrap.querySelectorAll<HTMLElement>(
    ".sidebar-social-icon",
  );
  socialIcons.forEach((icon, idx) => {
    icon.dataset.motionDone = "true";
    icon.style.opacity = "0";
    runMotionAnimation(
      motionLib,
      icon,
      { opacity: [0, 1], scale: [0.7, 1], y: [8, 0] },
      {
        type: "spring",
        stiffness: 320,
        damping: 20,
        delay: 0.26 + Math.min(idx * 0.045, 0.27),
        opacity: {
          duration: 0.28,
          delay: 0.26 + Math.min(idx * 0.045, 0.27),
          ease: "easeOut",
        },
      },
    );
  });

  const menuItems = sidebarWrap.querySelectorAll<HTMLElement>(
    ".sidebar-menu-link-wrap",
  );
  menuItems.forEach((item, idx) => {
    item.dataset.motionDone = "true";
    item.style.opacity = "0";
    runMotionAnimation(
      motionLib,
      item,
      { opacity: [0, 1], x: [-14, 0] },
      {
        duration: 0.44,
        delay: 0.24 + Math.min(idx * 0.045, 0.32),
        ease: EASE_OUT_EXPO,
      },
    );
  });
}

function animateArchiveSection(
  motionLib: NonNullable<Window["Motion"]>,
  section: HTMLElement,
) {
  section.dataset.motionDone = "true";
  clearInlineMotionStyles(section);

  const yearWrap = section.querySelector<HTMLElement>(".archive-year-wrap");
  if (yearWrap) {
    yearWrap.style.opacity = "0";
    runMotionAnimation(
      motionLib,
      yearWrap,
      { opacity: [0, 1], x: [-18, 0] },
      { duration: 0.48, ease: EASE_OUT_EXPO },
    );
  }

  const rows = section.querySelectorAll<HTMLElement>(".archive-article");
  rows.forEach((row, idx) => {
    row.dataset.motionDone = "true";
    row.style.opacity = "0";
    runMotionAnimation(
      motionLib,
      row,
      { opacity: [0, 1], x: [-16, 0] },
      {
        duration: 0.44,
        delay: 0.06 + Math.min(idx * 0.04, 0.48),
        ease: EASE_OUT_EXPO,
      },
    );
  });
}

function getRevealProfile(
  el: HTMLElement,
  type: string,
  delay: number,
  attrDuration: number,
): { keyframes: MotionKeyframes; options: MotionOptions } {
  const customDuration = attrDuration > 0 ? attrDuration : 0;

  // Post cards: grounded editorial rise with subtle micro-scale.
  if (el.classList.contains("post-wrap")) {
    return {
      keyframes: { opacity: [0, 1], y: [36, 0], scale: [0.98, 1] },
      options: {
        duration: customDuration || 0.58,
        delay,
        ease: EASE_OUT_QUINT,
      },
    };
  }

  // Archive category & tag capsules: playful spring pop.
  if (
    el.classList.contains("archives-category-list-item") ||
    el.classList.contains("archives-tag-list-item")
  ) {
    return {
      keyframes: { opacity: [0, 1], scale: [0.84, 1], y: [10, 0] },
      options: {
        type: "spring",
        stiffness: 320,
        damping: 20,
        delay,
        opacity: { duration: 0.3, delay, ease: "easeOut" },
      },
    };
  }

  // Sidebar widgets: calm upward settle.
  if (el.classList.contains("widget-wrap")) {
    return {
      keyframes: { opacity: [0, 1], y: [26, 0] },
      options: {
        duration: customDuration || 0.54,
        delay,
        ease: EASE_OUT_QUINT,
      },
    };
  }

  switch (type) {
    case "slide-up":
      return {
        keyframes: { opacity: [0, 1], y: [22, 0] },
        options: {
          duration: customDuration || 0.6,
          delay,
          ease: EASE_OUT_EXPO,
        },
      };
    case "slide-down":
      return {
        keyframes: { opacity: [0, 1], y: [-16, 0] },
        options: {
          duration: customDuration || 0.55,
          delay: delay || 0.08,
          ease: EASE_OUT_EXPO,
        },
      };
    case "zoom-in":
      return {
        keyframes: { opacity: [0, 1], scale: [0.9, 1], y: [8, 0] },
        options: {
          duration: customDuration || 0.4,
          delay,
          ease: EASE_OUT_EXPO,
        },
      };
    case "fade-up":
      return {
        keyframes: { opacity: [0, 1], y: [28, 0] },
        options: {
          duration: customDuration || 0.54,
          delay,
          ease: EASE_OUT_QUINT,
        },
      };
    case "fade-down":
      return {
        keyframes: { opacity: [0, 1], y: [-24, 0] },
        options: {
          duration: customDuration || 0.52,
          delay,
          ease: EASE_OUT_QUINT,
        },
      };
    case "fade-left":
      return {
        keyframes: { opacity: [0, 1], x: [28, 0] },
        options: {
          duration: customDuration || 0.54,
          delay,
          ease: EASE_OUT_QUINT,
        },
      };
    case "fade-right":
      return {
        keyframes: { opacity: [0, 1], x: [-28, 0] },
        options: {
          duration: customDuration || 0.54,
          delay,
          ease: EASE_OUT_QUINT,
        },
      };
    default:
      return {
        keyframes: { opacity: [0, 1], y: [18, 0] },
        options: {
          duration: customDuration || 0.48,
          delay,
          ease: EASE_OUT_QUINT,
        },
      };
  }
}

function bindMotionObservers() {
  activeCleanups.forEach((stop) => stop());
  activeCleanups = [];

  const elements = document.querySelectorAll<HTMLElement>(
    "[data-aos]:not([data-motion-done])",
  );
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const motionLib = window.Motion;
  if (prefersReducedMotion || !motionLib?.animate || !motionLib?.inView) {
    document.documentElement.classList.remove("motion-ready");
    revealImmediately(elements);
    return;
  }

  let cardBatchCount = 0;
  let pillBatchCount = 0;
  let frameResetScheduled = false;

  const scheduleFrameReset = () => {
    if (frameResetScheduled) return;
    frameResetScheduled = true;
    requestAnimationFrame(() => {
      cardBatchCount = 0;
      pillBatchCount = 0;
      frameResetScheduled = false;
    });
  };

  const nextBatchDelay = (isPill: boolean) => {
    scheduleFrameReset();
    if (isPill) {
      const delay = Math.min(pillBatchCount * 0.035, 0.28);
      pillBatchCount += 1;
      return delay;
    }
    const delay = Math.min(cardBatchCount * 0.07, 0.21);
    cardBatchCount += 1;
    return delay;
  };

  elements.forEach((el) => {
    const type = (el.getAttribute("data-aos") || "").trim();
    if (!type || type === "none") {
      el.dataset.motionDone = "true";
      return;
    }

    // Sidebar author card: avatar spring + stats count-up + menu cascade.
    if (
      el.classList.contains("sidebar-wrap") &&
      el.querySelector(".sidebar-author")
    ) {
      const stop = motionLib.inView(
        el,
        () => {
          if (el.dataset.motionDone === "true") return;
          animateSidebarCard(motionLib, el);
        },
        { margin: "0px 0px -20px 0px" },
      );
      activeCleanups.push(stop);
      return;
    }

    // Taxonomy category grids (/categories/): steady unified fade-in with no
    // transform/scale shift so cards settle cleanly while preserving hover lift.
    // (Homepage 3D carousel owns its own per-card transforms, so it animates as a whole.)
    if (
      el.classList.contains("post-categories-wrapper") &&
      !el.classList.contains("home-categories-track")
    ) {
      const cards = Array.from(
        el.querySelectorAll<HTMLElement>(".post-categories-wrap"),
      );
      if (cards.length > 0) {
        const stop = motionLib.inView(
          el,
          () => {
            if (el.dataset.motionDone === "true") return;
            el.dataset.motionDone = "true";
            clearInlineMotionStyles(el);

            cards.forEach((card) => {
              card.dataset.motionDone = "true";
              card.style.opacity = "0";
              runMotionAnimation(
                motionLib,
                card,
                { opacity: [0, 1] },
                {
                  duration: 0.42,
                  ease: EASE_OUT_QUINT,
                },
              );
            });
          },
          { margin: "0px 0px -40px 0px" },
        );
        activeCleanups.push(stop);
        return;
      }
    }

    // Friend link grid: cascade each friend card with buoyant poise.
    if (el.classList.contains("friend-wrap")) {
      const cards = Array.from(
        el.querySelectorAll<HTMLElement>(".friend-item-wrap"),
      );
      if (cards.length > 0) {
        const stop = motionLib.inView(
          el,
          () => {
            if (el.dataset.motionDone === "true") return;
            el.dataset.motionDone = "true";
            clearInlineMotionStyles(el);

            cards.forEach((card, idx) => {
              card.dataset.motionDone = "true";
              card.style.opacity = "0";
              runMotionAnimation(
                motionLib,
                card,
                { opacity: [0, 1], y: [26, 0], scale: [0.94, 1] },
                {
                  duration: 0.52,
                  delay: Math.min(idx * 0.065, 0.45),
                  ease: EASE_OUT_EXPO,
                },
              );
            });
          },
          { margin: "0px 0px -30px 0px" },
        );
        activeCleanups.push(stop);
        return;
      }
    }

    // Archive year blocks: timeline year header + staggered article rows.
    if (el.classList.contains("archives-wrap")) {
      const stop = motionLib.inView(
        el,
        () => {
          if (el.dataset.motionDone === "true") return;
          animateArchiveSection(motionLib, el);
        },
        { margin: "0px 0px -30px 0px" },
      );
      activeCleanups.push(stop);
      return;
    }

    const attrDelay = Number(el.getAttribute("data-aos-delay") || 0) / 1000;
    const attrDuration =
      Number(el.getAttribute("data-aos-duration") || 0) / 1000;
    const isPostCard = el.classList.contains("post-wrap");
    const isPill = type === "zoom-in";
    const margin = isPostCard ? "0px 0px -60px 0px" : "0px 0px -30px 0px";

    const stop = motionLib.inView(
      el,
      () => {
        if (el.dataset.motionDone === "true") return;
        el.dataset.motionDone = "true";
        el.style.opacity = "0";

        const delay = attrDelay > 0 ? attrDelay : nextBatchDelay(isPill);
        const { keyframes, options } = getRevealProfile(
          el,
          type,
          delay,
          attrDuration,
        );
        runMotionAnimation(motionLib, el, keyframes, options);
      },
      { margin },
    );

    activeCleanups.push(stop);
  });
}

function initMotion() {
  clearPendingLoaderWait();

  const loaderEl = document.getElementById("loader");
  const loaderStillCovering =
    loaderEl && !loaderEl.classList.contains("loading");

  if (!loaderStillCovering) {
    bindMotionObservers();
    return;
  }

  let started = false;
  const startOnce = (waitMs: number) => {
    if (started) return;
    started = true;
    clearPendingLoaderWait();
    if (waitMs > 0) {
      pendingLoaderTimer = window.setTimeout(() => {
        pendingLoaderTimer = null;
        bindMotionObservers();
      }, waitMs);
    } else {
      bindMotionObservers();
    }
  };

  pendingLoaderHandler = () => startOnce(140);
  window.addEventListener("reimu:loader:hidden", pendingLoaderHandler, {
    once: true,
  });

  // Safety fallback so content never remains hidden if loader does not emit.
  pendingLoaderTimer = window.setTimeout(() => startOnce(0), 900);
}

window.motionInit = initMotion;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMotion, { once: true });
} else {
  initMotion();
}
