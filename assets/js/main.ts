window.throttle = (func: (...args: any[]) => void, limit: number) => {
  let lastFunc: number | undefined, lastRan: number;

  return (...args) => {
    if (!lastRan || Date.now() - lastRan >= limit) {
      func(...args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(
        () => {
          func(...args);
          lastRan = Date.now();
        },
        limit - (Date.now() - lastRan),
      );
    }
  };
};

(function () {
  // Simple Selector
  window._$ = (selector: string) => document.querySelector(selector);
  window._$$ = (selector: string) => document.querySelectorAll(selector);

  // dark_mode
  const darkMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const resolveIsDark = (config: string) =>
    config === "true" || (config === "auto" && darkMediaQuery.matches);

  function setTheme(config: string) {
    const isDark = resolveIsDark(config);

    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("dark_mode", config);

    if (themeButton) {
      themeButton.id = `nav-${
        config === "true"
          ? "moon"
          : config === "false"
            ? "sun"
            : "circle-half-stroke"
      }-btn`;
      const labels = window.siteConfig?.i18n?.dark_mode;
      const modeLabel =
        config === "true"
          ? labels?.dark || "Dark mode (click to follow system)"
          : config === "false"
            ? labels?.light || "Light mode (click for dark mode)"
            : labels?.auto || "System theme (click for light mode)";
      themeButton.setAttribute("title", modeLabel);
      themeButton.setAttribute("aria-label", modeLabel);
    }

    document.body.dispatchEvent(
      new CustomEvent("reimu:theme-set", {
        detail: { isDark, mode: config },
      }),
    );
  }

  function applyThemeWithTransition(config: string, event?: MouseEvent) {
    const prevIsDark =
      document.documentElement.getAttribute("data-theme") === "dark";
    const nextIsDark = resolveIsDark(config);
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const startViewTransition = (
      document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      }
    ).startViewTransition;

    if (
      !startViewTransition ||
      prefersReducedMotion ||
      prevIsDark === nextIsDark
    ) {
      document.documentElement.classList.add("theme-switching");
      setTheme(config);
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("theme-switching");
      });
      return;
    }

    let x = event?.clientX ?? 0;
    let y = event?.clientY ?? 0;
    if (!x && !y && themeButton) {
      const rect = themeButton.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    document.documentElement.classList.add("theme-switching");

    const transition = startViewTransition.call(document, () => {
      setTheme(config);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // Ignore aborted transitions when toggled rapidly
      });

    transition.finished.finally(() => {
      document.documentElement.classList.remove("theme-switching");
    });
  }

  const dmConfig = (window as any).siteConfig?.dark_mode || {};
  let themeButton: HTMLElement | null = null;

  if (dmConfig.button !== false) {
    themeButton = document.createElement("a");
    themeButton.className = "nav-icon dark-mode-btn";
    themeButton.setAttribute("role", "button");
    themeButton.tabIndex = 0;
    _$("#sub-nav")?.append(themeButton);

    const toggleDarkMode = (event?: MouseEvent) => {
      const modes = ["auto", "false", "true"];
      const currentMode = localStorage.getItem("dark_mode") || "auto";
      const nextMode = modes[(modes.indexOf(currentMode) + 1) % 3];
      applyThemeWithTransition(nextMode, event);
    };
    themeButton.addEventListener("click", (event: MouseEvent) => {
      toggleDarkMode(event);
    });
    themeButton.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleDarkMode();
      }
    });
  }

  const savedMode =
    localStorage.getItem("dark_mode") ||
    document.documentElement.getAttribute("data-theme-mode") ||
    "auto";
  setTheme(savedMode);

  darkMediaQuery.addEventListener("change", () => {
    const currentMode =
      localStorage.getItem("dark_mode") ||
      document.documentElement.getAttribute("data-theme-mode") ||
      "auto";
    if (currentMode === "auto") {
      setTheme("auto");
    }
  });

  let oldScrollTop = 0;
  let scrollTicking = false;
  document.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        const scrollTop =
          document.documentElement.scrollTop || document.body.scrollTop;
        const diffY = scrollTop - oldScrollTop;
        window.diffY = diffY;
        oldScrollTop = scrollTop;
        if (diffY < 0) {
          _$("#header-nav")?.classList.remove("header-nav-hidden");
        } else if (diffY > 0) {
          _$("#header-nav")?.classList.add("header-nav-hidden");
        }
        scrollTicking = false;
      });
    },
    { passive: true },
  );

  if (window.reimuColors) {
    const colors = window.reimuColors;
    function appendStylesheet() {
      const existingStyle = _$("#reimu-generated-theme-style");
      if (existingStyle) {
        return;
      }
      const css = `
    :root {
      --md-sys-color-primary: var(--md-sys-color-primary-light);
      --md-sys-color-on-primary: var(--md-sys-color-on-primary-light);
      --md-sys-color-primary-container: var(--md-sys-color-primary-container-light);
      --md-sys-color-on-primary-container: var(--md-sys-color-on-primary-container-light);
      --md-sys-color-secondary: var(--md-sys-color-secondary-light);
      --md-sys-color-on-secondary: var(--md-sys-color-on-secondary-light);
      --md-sys-color-secondary-container: var(--md-sys-color-secondary-container-light);
      --md-sys-color-on-secondary-container: var(--md-sys-color-on-secondary-container-light);
      --md-sys-color-tertiary: var(--md-sys-color-tertiary-light);
      --md-sys-color-on-tertiary: var(--md-sys-color-on-tertiary-light);
      --md-sys-color-tertiary-container: var(--md-sys-color-tertiary-container-light);
      --md-sys-color-on-tertiary-container: var(--md-sys-color-on-tertiary-container-light);
      --md-sys-color-surface: var(--md-sys-color-surface-light);
      --md-sys-color-surface-container-lowest: var(--md-sys-color-surface-container-lowest-light);
      --md-sys-color-surface-container-low: var(--md-sys-color-surface-container-low-light);
      --md-sys-color-surface-container: var(--md-sys-color-surface-container-light);
      --md-sys-color-surface-container-high: var(--md-sys-color-surface-container-high-light);
      --md-sys-color-callout-bg: var(--md-sys-color-surface-container-low-light);
      --md-sys-color-header-background: var(--md-sys-color-header-background-light);
      --md-sys-color-outline: var(--md-sys-color-outline-light);
      --md-sys-color-outline-variant: var(--md-sys-color-outline-variant-light);

      --red-0: var(--reimu-hct-red-0-light);
      --red-1: var(--reimu-hct-red-1-light);
      --red-2: var(--reimu-hct-red-2-light);
      --red-3: var(--reimu-hct-red-3-light);
      --red-4: var(--reimu-hct-red-4-light);
      --red-5: var(--reimu-hct-red-5-light);
      --red-5-5: var(--reimu-hct-red-5-5-light);
      --red-6: var(--reimu-hct-red-6-light);

      --color-border: var(--md-sys-color-outline-variant);
      --color-h2-border: var(--md-sys-color-outline-variant);
      --color-link: var(--red-1);
      --color-meta-shadow: var(--reimu-hct-meta-shadow-light);
      --color-h2-after: var(--red-1);
      --color-red-6-shadow: var(--reimu-hct-shadow-6-light);
      --color-red-3-shadow: var(--reimu-hct-shadow-3-light);
      --color-background: var(--md-sys-color-surface-container);
      --color-wrap: var(--md-sys-color-surface-container-lowest);
      --color-sticky: var(--md-sys-color-surface-container-lowest);
      --color-footer-background: var(--md-sys-color-surface-container-lowest);
      --color-mobile-nav-background: var(--md-sys-color-surface-container-lowest);
      --color-header-background: var(--md-sys-color-header-background);
      --color-code-background: var(--md-sys-color-surface-container-low);
    }

    [data-theme="dark"]:root {
      --md-sys-color-primary: var(--md-sys-color-primary-dark);
      --md-sys-color-on-primary: var(--md-sys-color-on-primary-dark);
      --md-sys-color-primary-container: var(--md-sys-color-primary-container-dark);
      --md-sys-color-on-primary-container: var(--md-sys-color-on-primary-container-dark);
      --md-sys-color-secondary: var(--md-sys-color-secondary-dark);
      --md-sys-color-on-secondary: var(--md-sys-color-on-secondary-dark);
      --md-sys-color-secondary-container: var(--md-sys-color-secondary-container-dark);
      --md-sys-color-on-secondary-container: var(--md-sys-color-on-secondary-container-dark);
      --md-sys-color-tertiary: var(--md-sys-color-tertiary-dark);
      --md-sys-color-on-tertiary: var(--md-sys-color-on-tertiary-dark);
      --md-sys-color-tertiary-container: var(--md-sys-color-tertiary-container-dark);
      --md-sys-color-on-tertiary-container: var(--md-sys-color-on-tertiary-container-dark);
      --md-sys-color-surface: var(--md-sys-color-surface-dark);
      --md-sys-color-surface-container-lowest: var(--md-sys-color-surface-container-lowest-dark);
      --md-sys-color-surface-container-low: var(--md-sys-color-surface-container-low-dark);
      --md-sys-color-surface-container: var(--md-sys-color-surface-container-dark);
      --md-sys-color-surface-container-high: var(--md-sys-color-surface-container-high-dark);
      --md-sys-color-callout-bg: var(--md-sys-color-surface-container-high-dark);
      --md-sys-color-header-background: var(--md-sys-color-header-background-dark);
      --md-sys-color-outline: var(--md-sys-color-outline-dark);
      --md-sys-color-outline-variant: var(--md-sys-color-outline-variant-dark);

      --red-0: var(--reimu-hct-red-0-dark);
      --red-1: var(--reimu-hct-red-1-dark);
      --red-2: var(--reimu-hct-red-2-dark);
      --red-3: var(--reimu-hct-red-3-dark);
      --red-4: var(--reimu-hct-red-4-dark);
      --red-5: var(--reimu-hct-red-5-dark);
      --red-5-5: var(--reimu-hct-red-5-5-dark);
      --red-6: var(--reimu-hct-red-6-dark);

      --color-border: var(--md-sys-color-outline-variant);
      --color-h2-border: var(--md-sys-color-outline-variant);
      --color-meta-shadow: var(--reimu-hct-meta-shadow-dark);
      --color-red-6-shadow: var(--reimu-hct-shadow-6-dark);
      --color-red-3-shadow: var(--reimu-hct-shadow-3-dark);
      --color-background: var(--md-sys-color-surface);
      --color-wrap: var(--md-sys-color-surface-container);
      --color-sticky: var(--md-sys-color-surface-container);
      --color-footer-background: var(--md-sys-color-surface);
      --color-mobile-nav-background: var(--md-sys-color-surface);
      --color-header-background: var(--md-sys-color-header-background);
      --color-code-background: var(--md-sys-color-surface-container-high);
    }

    body ::selection {
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
    }

    #page-nav .current,
    #page-nav a:hover,
    [data-theme="dark"] #page-nav .current,
    [data-theme="dark"] #page-nav a:hover,
    .article-more-link a:hover,
    .sidebar-menu-link-wrap.link-active .sidebar-menu-link,
    .sidebar-menu-link-wrap.link-active .sidebar-menu-icon,
    [data-theme="dark"] .sidebar-menu-link-wrap.link-active .sidebar-menu-link,
    [data-theme="dark"] .sidebar-menu-link-wrap.link-active .sidebar-menu-icon {
      color: var(--md-sys-color-on-primary);
    }

    .article-tag-list-item,
    .archives-tag-list-item,
    .archives-category-list-item,
    .widget-tag-chip,
    [data-theme="dark"] .widget-tag-chip,
    .article-date-link,
    .article-comment-link,
    .article-visitor-link,
    .widget-item-badge,
    [data-theme="dark"] .widget-item-badge {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }

    .article-category-link,
    .article-tag-list-link,
    .archives-category-list-link,
    .archives-tag-list-link {
      color: var(--md-sys-color-on-secondary-container);
    }

    .widget-tag-chip,
    .widget-item-badge {
      color: var(--md-sys-color-on-secondary-container) !important;
    }

    .widget-tag-chip:hover,
    [data-theme="dark"] .widget-tag-chip:hover {
      background: var(--md-sys-color-secondary);
      color: var(--md-sys-color-on-secondary) !important;
    }

    .sidebar-author-name {
      color: var(--md-sys-color-secondary);
    }

    .sidebar-btn-wrapper .sidebar-toc-btn,
    .sidebar-btn-wrapper .sidebar-common-btn,
    [data-theme="dark"] .sidebar-btn-wrapper .sidebar-toc-btn,
    [data-theme="dark"] .sidebar-btn-wrapper .sidebar-common-btn {
      filter: none;
    }

    .sidebar-btn-wrapper .sidebar-toc-btn:not(.current),
    .sidebar-btn-wrapper .sidebar-common-btn:not(.current) {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }

    .sidebar-btn-wrapper .current {
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }

    .article-entry blockquote,
    .article-copyright,
    #comments blockquote {
      background: var(--md-sys-color-callout-bg);
      border-left-color: var(--md-sys-color-tertiary) !important;
    }

    .article-entry details {
      background-color: var(--md-sys-color-callout-bg);
    }

    .article-entry summary:hover,
    .article-entry details[open] summary {
      background-color: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }

    .sidebar-toc-wrapper li:before,
    .widget li:before {
      background: var(--md-sys-color-tertiary);
    }

    .sidebar-toc-wrapper li:hover:before,
    .widget li:hover:before {
      background: var(--md-sys-color-primary);
    }
    `;

      const style = document.createElement("style");
      style.id = "reimu-generated-theme-style";
      style.textContent = css;
      document.body.appendChild(style);
    }
    // Sample the entire source image regardless of the banner's CSS crop.
    function bannerPixels(image: HTMLImageElement) {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 192 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    }

    window.generateSchemeHandler = async () => {
      const banner = window.bannerElement;
      if (!banner) return;
      try {
        const image = banner.currentSrc || banner.src;
        const rgb = banner.style.backgroundColor.match(/\d+/g);
        if (!image && !rgb) return;
        const mcu = await window.safeImport(colors.src, colors.integrity);
        const {
          sourceColorFromImageBytes,
          argbFromRgb,
          hexFromArgb,
          redFromArgb,
          greenFromArgb,
          blueFromArgb,
          Hct,
          MaterialDynamicColors,
          SchemeTonalSpot,
          SchemeVibrant,
          SchemeExpressive,
          SchemeFidelity,
          SchemeContent,
          SchemeNeutral,
          SchemeMonochrome,
          SchemeRainbow,
          SchemeFruitSalad,
        } = mcu;

        let source: number;
        if (image) {
          await banner.decode();
          source = await sourceColorFromImageBytes(bannerPixels(banner));
        } else if (rgb) {
          source = argbFromRgb(...rgb.slice(0, 3).map(Number));
        } else {
          return;
        }

        const schemeConstructors: Record<string, any> = {
          tonal_spot: SchemeTonalSpot,
          vibrant: SchemeVibrant,
          expressive: SchemeExpressive,
          fidelity: SchemeFidelity,
          content: SchemeContent,
          neutral: SchemeNeutral,
          monochrome: SchemeMonochrome,
          rainbow: SchemeRainbow,
          fruit_salad: SchemeFruitSalad,
        };
        const schemeKey = String(colors.scheme || "tonal_spot")
          .trim()
          .toLowerCase()
          .replace(/[\s-]+/g, "_");
        const SchemeCtor = schemeConstructors[schemeKey] || SchemeTonalSpot;
        const rawContrast = Number(colors.contrast ?? 0);
        const contrastLevel = Number.isFinite(rawContrast)
          ? Math.max(-1, Math.min(1, rawContrast))
          : 0;

        const sourceHct = Hct.fromInt(source);
        const light = new SchemeCtor(sourceHct, false, contrastLevel);
        const dark = new SchemeCtor(sourceHct, true, contrastLevel);

        const rgbaFromArgb = (argb: number, alpha: number) =>
          `rgba(${redFromArgb(argb)}, ${greenFromArgb(argb)}, ${blueFromArgb(argb)}, ${alpha})`;

        const style = document.documentElement.style;
        const applySchemeTokens = (scheme: any, suffix: "light" | "dark", isDark: boolean) => {
          const role = (token: any) => token.getArgb(scheme);
          const primary = role(MaterialDynamicColors.primary);
          const primaryTone = Math.round(Hct.fromInt(primary).tone);
          const palette = scheme.primaryPalette;

          const mdRoles: [string, number][] = [
            ["primary", primary],
            ["on-primary", role(MaterialDynamicColors.onPrimary)],
            ["primary-container", role(MaterialDynamicColors.primaryContainer)],
            ["on-primary-container", role(MaterialDynamicColors.onPrimaryContainer)],
            ["secondary", role(MaterialDynamicColors.secondary)],
            ["on-secondary", role(MaterialDynamicColors.onSecondary)],
            ["secondary-container", role(MaterialDynamicColors.secondaryContainer)],
            ["on-secondary-container", role(MaterialDynamicColors.onSecondaryContainer)],
            ["tertiary", role(MaterialDynamicColors.tertiary)],
            ["on-tertiary", role(MaterialDynamicColors.onTertiary)],
            ["tertiary-container", role(MaterialDynamicColors.tertiaryContainer)],
            ["on-tertiary-container", role(MaterialDynamicColors.onTertiaryContainer)],
            ["surface", role(MaterialDynamicColors.surface)],
            ["surface-container-lowest", role(MaterialDynamicColors.surfaceContainerLowest)],
            ["surface-container-low", role(MaterialDynamicColors.surfaceContainerLow)],
            ["surface-container", role(MaterialDynamicColors.surfaceContainer)],
            ["surface-container-high", role(MaterialDynamicColors.surfaceContainerHigh)],
            ["outline", role(MaterialDynamicColors.outline)],
            ["outline-variant", role(MaterialDynamicColors.outlineVariant)],
          ];

          for (const [name, argb] of mdRoles) {
            style.setProperty(`--md-sys-color-${name}-${suffix}`, hexFromArgb(argb));
          }

          const headerBase = isDark
            ? role(MaterialDynamicColors.surfaceContainerLow)
            : role(MaterialDynamicColors.surfaceContainerLowest);
          style.setProperty(
            `--md-sys-color-header-background-${suffix}`,
            rgbaFromArgb(headerBase, isDark ? 0.92 : 0.9),
          );

          const softTone = (tone: number, maxChroma: number) =>
            Hct.from(palette.hue, Math.min(palette.chroma, maxChroma), tone).toInt();

          const ramp: [string, number][] = isDark
            ? [
                ["0", palette.tone(Math.min(100, primaryTone + 8))],
                ["1", primary],
                ["2", palette.tone(72)],
                ["3", softTone(56, 42)],
                ["4", softTone(42, 32)],
                ["5", softTone(24, 24)],
                ["5-5", softTone(19, 18)],
                ["6", softTone(15, 14)],
              ]
            : [
                ["0", palette.tone(Math.max(0, primaryTone - 10))],
                ["1", primary],
                ["2", palette.tone(52)],
                ["3", softTone(72, 36)],
                ["4", softTone(82, 26)],
                ["5", softTone(92, 18)],
                ["5-5", softTone(95, 12)],
                ["6", softTone(97, 8)],
              ];

          for (const [step, argb] of ramp) {
            style.setProperty(`--reimu-hct-red-${step}-${suffix}`, hexFromArgb(argb));
          }

          const shadowBase = scheme.neutralPalette.tone(isDark ? 4 : 10);
          style.setProperty(
            `--reimu-hct-meta-shadow-${suffix}`,
            rgbaFromArgb(shadowBase, isDark ? 0.24 : 0.08),
          );
          style.setProperty(
            `--reimu-hct-shadow-6-${suffix}`,
            rgbaFromArgb(primary, isDark ? 0.42 : 0.45),
          );
          style.setProperty(
            `--reimu-hct-shadow-3-${suffix}`,
            rgbaFromArgb(primary, isDark ? 0.22 : 0.24),
          );
        };

        applySchemeTokens(light, "light", false);
        applySchemeTokens(dark, "dark", true);
        appendStylesheet();
      } catch (error) {
        console.warn("Using default banner colors", error);
      }
    };
  }
})();

window.safeImport = async (url: string, integrity?: string) => {
  if (!integrity) {
    return import(url);
  }
  const response = await fetch(url);
  const moduleContent = await response.text();

  const actualHash = await crypto.subtle.digest(
    "SHA-384",
    new TextEncoder().encode(moduleContent),
  );
  const hashBase64 =
    "sha384-" + btoa(String.fromCharCode(...new Uint8Array(actualHash)));

  if (hashBase64 !== integrity) {
    throw new Error(`Integrity check failed for ${url}`);
  }

  const blob = new Blob([moduleContent], { type: "application/javascript" });
  const blobUrl = URL.createObjectURL(blob);
  try {
    return await import(blobUrl);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
};
