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
      --red-0: var(--md-sys-color-primary-light);
      --red-1: color-mix(in srgb, var(--md-sys-color-primary-light) 90%, white);
      --red-2: color-mix(in srgb, var(--md-sys-color-primary-light) 75%, white);
      --red-3: color-mix(in srgb, var(--md-sys-color-primary-light) 55%, white);
      --red-4: color-mix(in srgb, var(--md-sys-color-primary-light) 40%, white);
      --red-5: color-mix(in srgb, var(--md-sys-color-primary-light) 15%, white);
      --red-5-5: color-mix(in srgb, var(--md-sys-color-primary-light) 10%, white);
      --red-6: color-mix(in srgb, var(--md-sys-color-primary-light) 5%, white);
    
      --color-border: var(--red-3);
      --color-link: var(--red-1);
      --color-meta-shadow: var(--red-6);
      --color-h2-after: var(--red-1);
      --color-red-6-shadow: var(--red-2);
      --color-red-3-shadow: var(--red-3);
    }
    
    [data-theme="dark"]:root {
      --red-0: var(--red-1);
      --red-1: color-mix(in srgb, var(--md-sys-color-primary-dark) 90%, white);
      --red-2: color-mix(in srgb, var(--md-sys-color-primary-dark) 80%, white);
      --red-3: color-mix(in srgb, var(--md-sys-color-primary-dark) 75%, white);
      --red-4: color-mix(in srgb, var(--md-sys-color-primary-dark) 30%, transparent);
      --red-5: color-mix(in srgb, var(--md-sys-color-primary-dark) 20%, transparent);
      --red-5-5: color-mix(in srgb, var(--md-sys-color-primary-dark) 10%, transparent);
      --red-6: color-mix(in srgb, var(--md-sys-color-primary-dark) 5%, transparent);
      
      --color-border: var(--red-5);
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
        const { sourceColorFromImageBytes, themeFromSourceColor, hexFromArgb, argbFromRgb } =
          await window.safeImport(colors.src, colors.integrity);
        let source: number;
        if (image) {
          await banner.decode();
          source = await sourceColorFromImageBytes(bannerPixels(banner));
        } else if (rgb) {
          source = argbFromRgb(...rgb.slice(0, 3).map(Number));
        } else {
          return;
        }
        const { schemes } = themeFromSourceColor(source);
        const style = document.documentElement.style;
        style.setProperty("--md-sys-color-primary-light", hexFromArgb(schemes.light.primary));
        style.setProperty("--md-sys-color-primary-dark", hexFromArgb(schemes.dark.primary));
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
