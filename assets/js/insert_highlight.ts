(() => {
  const codeLabels = window.siteConfig?.i18n?.code;
  const copyLabel = (codeLabels?.copy || "Copy code").replace(/"/g, "&quot;");
  const expandLabel = (codeLabels?.expand || "Toggle code block").replace(/"/g, "&quot;");
  const codeFigcaption = `
  <div class="code-figcaption">
    <div class="code-left-wrap">
      <div class="code-decoration"></div>
      <div class="code-lang"></div>
    </div>
    <div class="code-right-wrap">
      <div class="code-copy icon-copy" role="button" tabindex="0" aria-label="${copyLabel}" title="${copyLabel}"></div>
      <div class="icon-chevron-down code-expand" role="button" tabindex="0" aria-label="${expandLabel}" title="${expandLabel}"></div>
    </div>
  </div>
  <div class="code-figcaption-bottom">
    <span class="code-name"></span>
    <a class="code-link"></a>
  </div>`;
  const reimuConfig = window.siteConfig?.code_block || {};
  const expandThreshold = reimuConfig.expand;
  _$$("div.highlight").forEach((element) => {
    if (!element.querySelector(".code-figcaption")) {
      element.insertAdjacentHTML("afterbegin", codeFigcaption);
    }
    if (expandThreshold !== undefined) {
      if (
        expandThreshold === false ||
        (typeof expandThreshold === "number" &&
          element.querySelectorAll("code[data-lang] .line").length >
            expandThreshold)
      ) {
        element.classList.add("code-closed");
      }
    }
    const codeFigcaptionBottom = element.querySelector(
      ".code-figcaption-bottom",
    ) as HTMLDivElement;
    const fileName = element.getAttribute("name");
    const codeName = element.querySelector(".code-name") as HTMLDivElement;
    if (fileName) {
      codeName.innerText = fileName;
    } else {
      codeName.innerText = "";
    }
    const url = element.getAttribute("url");
    const linkText = element.getAttribute("link_text");
    const codeLink = element.querySelector(".code-link") as HTMLDivElement;
    if (url) {
      codeLink.setAttribute("href", url);
      codeLink.innerText = linkText || url;
      codeFigcaptionBottom.classList.add("has-link");
    } else {
      codeLink.setAttribute("href", "");
      codeLink.innerText = "";
      codeFigcaptionBottom.classList.remove("has-link");
    }
    if (fileName || url) {
      codeFigcaptionBottom.style.marginBottom = "12px";
    } else {
      codeFigcaptionBottom.style.marginBottom = "0";
    }
  });
  // 代码收缩
  _$$(".code-expand").forEach((element) => {
    const toggle = () => {
      element.closest("div.highlight")?.classList.toggle("code-closed");
    };
    element.addEventListener("click", toggle);
    element.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  // 代码语言
  _$$("div.highlight").forEach((element) => {
    // 判断是否有line-numbers
    let code: HTMLElement;
    if (element.querySelector("table")) {
      code = element.querySelector("tr td:last-of-type code") as HTMLElement;
    } else {
      code = element.querySelector("code") as HTMLElement;
    }
    if (!code) {
      return;
    }
    const codeLanguage = code.dataset.lang;
    if (!codeLanguage) {
      return;
    }
    const langName = codeLanguage
      .replace("line-numbers", "")
      .replace("language-", "")
      .trim()
      .toUpperCase();

    const wrapper = code.closest(".highlight");
    if (wrapper) {
      const lang = wrapper.querySelector(".code-lang") as HTMLDivElement;
      if (lang) {
        lang.innerText = langName;
      }
    }
  });

  const getLocalizedText = (config: any, defaultText: string) => {
    if (typeof config === "string") return config;
    if (typeof config === "object" && config !== null) {
      const lang = document.documentElement.lang.toLowerCase();
      const key = Object.keys(config).find((k) => k.toLowerCase() === lang);
      if (key && config[key]) return config[key];
    }
    return defaultText;
  };

  // Native Clipboard API copy (no ClipboardJS dependency)
  _$$(".code-copy").forEach((trigger) => {
    const copyCode = async () => {
      const highlight = trigger.closest("div.highlight");
      if (!highlight) return;
      const td =
        (highlight.querySelector("tr td:last-of-type") as HTMLElement | null) ||
        (highlight.querySelector("code") as HTMLElement | null);
      let selectedText = td?.innerText || "";

      const clipCfg = window.siteConfig?.clipboard;
      if (clipCfg?.copyright?.enable) {
        const notice = clipCfg.copyright.content?.trim();
        if (notice && selectedText.length >= (clipCfg.copyright.count || 0)) {
          selectedText += "\n\n" + notice;
        }
      }

      const tooltip = _$("#copy-tooltip") as HTMLElement | null;
      try {
        await navigator.clipboard.writeText(selectedText);
        trigger.classList.add("icon-check");
        trigger.classList.remove("icon-copy");
        if (tooltip) {
          tooltip.innerText = getLocalizedText(
            clipCfg?.success,
            "Copy successfully (*^▽^*)",
          );
          tooltip.style.opacity = "1";
        }
        setTimeout(() => {
          if (tooltip) tooltip.style.opacity = "0";
          trigger.classList.add("icon-copy");
          trigger.classList.remove("icon-check");
        }, 1000);
      } catch {
        trigger.classList.add("icon-times");
        trigger.classList.remove("icon-copy");
        if (tooltip) {
          tooltip.innerText = getLocalizedText(
            clipCfg?.fail,
            "Copy failed (ﾟ⊿ﾟ)ﾂ",
          );
          tooltip.style.opacity = "1";
        }
        setTimeout(() => {
          if (tooltip) tooltip.style.opacity = "0";
          trigger.classList.add("icon-copy");
          trigger.classList.remove("icon-times");
        }, 1000);
      }
    };
    trigger.addEventListener("click", copyCode);
    trigger.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        void copyCode();
      }
    });
  });

})();
