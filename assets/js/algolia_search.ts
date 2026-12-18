// Modern Algolia v5 Lite search UI (no InstantSearch dependency).
let algoliaInitPromise: Promise<boolean> | null = null;
let algoliaClient: any = null;
let algoliaStarted = false;
let searchSeq = 0;
let debounceTimer: number | null = null;

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const loadScriptOnce = (info?: { src: string; integrity?: string }) =>
  new Promise<void>((resolve, reject) => {
    if (!info?.src) {
      reject(new Error("Missing script URL"));
      return;
    }
    const existing = document.querySelector(
      `script[src="${info.src}"]`,
    ) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(), { once: true });
      }
      return;
    }
    const s = document.createElement("script");
    s.src = info.src;
    if (info.integrity) {
      s.integrity = info.integrity;
      s.crossOrigin = "anonymous";
    }
    s.onload = () => {
      s.dataset.loaded = "true";
      resolve();
    };
    s.onerror = () => {
      s.remove();
      reject(new Error(`Failed to load ${info.src}`));
    };
    document.head.appendChild(s);
  });

const getLiteClientFactory = () => {
  const mod = (window as any)["algoliasearch/lite"];
  return mod?.liteClient || (window as any).algoliasearch;
};

const renderHitItem = (data: any) => {
  let title = data.title;
  let highlightTitle = data._highlightResult?.title?.value;
  if (!title && data.type) {
    if (data.type === "content" && data.content) {
      title = data.content;
      highlightTitle = data._highlightResult?.content?.value;
    } else if (data.type.startsWith("lvl") && data.hierarchy) {
      title = Object.values(data.hierarchy).join(" > ");
      highlightTitle = Object.values(data._highlightResult?.hierarchy || {})
        .map((v: any) => v?.value)
        .filter(Boolean)
        .join(" > ");
    }
  }
  const href = String(data.permalink ?? data.url ?? "#");
  if (!URL.canParse(href, location.href) || new URL(href, location.href).origin !== location.origin) return "";
  const safeHref = escapeHtml(href);
  const safeTitle = escapeHtml(String(title || ""));
  const label = highlightTitle
    ? escapeHtml(String(highlightTitle)).replace(/&lt;(\/?em)&gt;/g, "<$1>")
    : safeTitle;
  return (
    `<div class="reimu-hit-item">` +
    `<a href="${safeHref}" class="reimu-hit-item-link" title="${safeTitle}">${label}</a>` +
    `</div>`
  );
};

const renderPagination = (
  container: HTMLElement,
  page: number,
  nbPages: number,
  onSelect: (nextPage: number) => void,
) => {
  if (nbPages <= 1) {
    container.innerHTML = "";
    return;
  }
  const ul = document.createElement("ul");
  ul.className = "pagination";

  const addItem = (
    label: string,
    targetPage: number,
    disabled: boolean,
    selected = false,
  ) => {
    const li = document.createElement("li");
    li.className = "pagination-item";
    if (selected) li.classList.add("current");
    if (disabled) li.classList.add("disabled-item");

    const link = document.createElement(disabled ? "span" : "a");
    link.className = "page-number";
    link.textContent = label;
    if (!disabled) {
      link.setAttribute("href", "#");
      link.addEventListener("click", (e) => {
        e.preventDefault();
        onSelect(targetPage);
      });
    }
    li.appendChild(link);
    ul.appendChild(li);
  };

  addItem("‹", page - 1, page <= 0);
  const start = Math.max(0, page - 2);
  const end = Math.min(nbPages - 1, page + 2);
  for (let i = start; i <= end; i += 1) {
    addItem(String(i + 1), i, i === page, i === page);
  }
  addItem("›", page + 1, page >= nbPages - 1);

  container.innerHTML = "";
  container.appendChild(ul);
};

type LocalPost = {
  title: string;
  content: string;
  permalink: string;
  categories: string[];
  tags: string[];
};

let localIndex: Promise<LocalPost[]> | undefined;
const localSearch = async (query: string, page: number, size: number) => {
  const start = performance.now();
  localIndex ??= fetch(ALGOLIA_CONFIG.localURL)
    .then((response) => {
      if (!response.ok) throw new Error("Search index unavailable");
      return response.json();
    })
    .catch((error) => {
      localIndex = undefined;
      throw error;
    });
  const terms = query.toLowerCase().split(/\s+/);
  const matches = (await localIndex).filter((post) => {
    const text = [post.title, post.content, post.categories, post.tags].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  return {
    hits: matches.slice(page * size, (page + 1) * size),
    nbHits: matches.length,
    nbPages: Math.ceil(matches.length / size),
    processingTimeMS: Math.round(performance.now() - start),
    page,
  };
};

const runSearch = async (query: string, page = 0) => {
  const algoliaSettings = ALGOLIA_CONFIG.algolia;
  const statsEl = _$("#reimu-stats") as HTMLElement | null;
  const hitsEl = _$("#reimu-hits") as HTMLElement | null;
  const paginationEl = _$("#reimu-pagination") as HTMLElement | null;
  if (!hitsEl || !statsEl || !paginationEl) return;

  const trimmed = query.trim();
  if (!trimmed) {
    statsEl.innerHTML = "";
    hitsEl.innerHTML = "";
    paginationEl.innerHTML = "";
    return;
  }

  const seq = ++searchSeq;
  try {
    const hitsPerPage = algoliaSettings.hits.per_page || 10;
    let result;
    let remote = false;
    if (algoliaClient) {
      try {
        const response = await algoliaClient.searchForHits({
          requests: [{ indexName: algoliaSettings.indexName, query: trimmed, page, hitsPerPage }],
        });
        result = response.results[0];
        remote = Array.isArray(result?.hits);
      } catch (error) {
        if (!ALGOLIA_CONFIG.localURL) throw error;
      }
    }
    if (seq !== searchSeq) return;
    if (!remote) {
      if (!ALGOLIA_CONFIG.localURL) return;
      result = await localSearch(trimmed, page, hitsPerPage);
    }
    if (seq !== searchSeq) return;

    const hits = result?.hits || [];
    const nbHits = result?.nbHits ?? hits.length;
    const processingTimeMS = result?.processingTimeMS ?? 0;
    const nbPages = result?.nbPages ?? 0;

    const stats = algoliaSettings.labels.hits_stats
      .replace(/\$\{hits}/, String(nbHits))
      .replace(/\$\{time}/, String(processingTimeMS));
    statsEl.innerHTML =
      stats +
      (remote ? `<span class="reimu-powered"><img src="${escapeHtml(ALGOLIA_CONFIG.logo)}" alt="Algolia" /></span>` : "") + "<hr />";

    if (hits.length === 0) {
      hitsEl.innerHTML =
        `<div id="reimu-hits-empty">` +
        algoliaSettings.labels.hits_empty.replace(/\$\{query}/, escapeHtml(trimmed)) +
        `</div>`;
    } else {
      hitsEl.innerHTML = hits.map(renderHitItem).join("");
    }

    renderPagination(paginationEl, result?.page ?? page, nbPages, (nextPage) => {
      runSearch(trimmed, nextPage);
    });
  } catch (err) {
    if (seq !== searchSeq) return;
    statsEl.textContent = "";
    hitsEl.textContent = "⚠ " + algoliaSettings.labels.input_placeholder;
    paginationEl.replaceChildren();
    console.error("Search request failed.", err);
  }
};

const mountSearchBox = () => {
  const inputContainer = _$("#reimu-search-input") as HTMLElement | null;
  if (!inputContainer || inputContainer.querySelector("input")) return;

  const input = document.createElement("input");
  input.type = "search";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.placeholder = ALGOLIA_CONFIG.algolia.labels.input_placeholder || "";
  input.setAttribute("aria-label", input.placeholder);
  input.addEventListener("input", () => {
    ++searchSeq;
    if (debounceTimer !== null) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      runSearch(input.value, 0);
    }, 150);
  });
  inputContainer.appendChild(input);
};

const ensureAlgoliaReady = (): Promise<boolean> => {
  mountSearchBox();
  if (algoliaStarted) return Promise.resolve(true);
  if (algoliaInitPromise) return algoliaInitPromise;

  const algoliaSettings = ALGOLIA_CONFIG.algolia;
  const isAlgoliaSettingsValid =
    algoliaSettings.applicationID &&
    algoliaSettings.apiKey &&
    algoliaSettings.indexName;

  if (!ALGOLIA_CONFIG.remote || !isAlgoliaSettingsValid) {
    return Promise.resolve(Boolean(ALGOLIA_CONFIG.localURL));
  }

  const scripts = (ALGOLIA_CONFIG as any).scripts;
  algoliaInitPromise = (
    getLiteClientFactory()
      ? Promise.resolve()
      : loadScriptOnce(scripts?.algolia)
  )
    .then(() => {
      const createClient = getLiteClientFactory();
      if (!createClient) {
        console.error("Algolia Lite client is not loaded.");
        algoliaInitPromise = null;
        return Boolean(ALGOLIA_CONFIG.localURL);
      }
      algoliaClient = createClient(
        algoliaSettings.applicationID,
        algoliaSettings.apiKey,
      );
      algoliaStarted = true;
      const input = _$("#reimu-search-input input") as HTMLInputElement | null;
      if (input?.value.trim()) {
        runSearch(input.value, 0);
      }
      return true;
    })
    .catch((err) => {
      console.error("Failed to load Algolia script.", err);
      algoliaInitPromise = null;
      return Boolean(ALGOLIA_CONFIG.localURL);
    });

  return algoliaInitPromise;
};

const openSearchPopup = () => {
  const popup = _$(".popup");
  if (!popup || popup.classList.contains("show")) return;

  const scrollWidth =
    window.innerWidth - document.documentElement.offsetWidth;
  _$("#container")!.style.marginRight = scrollWidth + "px";
  _$("#header-nav")!.style.marginRight = scrollWidth + "px";
  popup.classList.add("show");
  _$("#mask")?.classList.remove("hide");
  document.body.style.overflow = "hidden";

  const keydownHandler = (e: KeyboardEvent) => {
    const focusables = popup.querySelectorAll("input, button, [href]");
    const firstFocusable = focusables[0] as HTMLElement;
    const lastFocusable = focusables[focusables.length - 1] as HTMLElement;
    if (e.key === "Escape") {
      closePopup();
    } else if (e.key === "Tab" && focusables.length) {
      if (e.shiftKey && document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable?.focus();
      } else if (!e.shiftKey && document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable?.focus();
      }
    }
  };
  document.addEventListener("keydown", keydownHandler);
  function closePopup() {
    popup.classList.remove("show");
    _$("#mask")?.classList.add("hide");
    _$("#container")!.style.marginRight = "";
    _$("#header-nav")!.style.marginRight = "";
    document.body.style.overflow = "";
    document.removeEventListener("keydown", keydownHandler);
    _$("#nav-search-btn")?.focus();
  }
  (popup as any).__closePopup = closePopup;

  void ensureAlgoliaReady();
  (_$("#reimu-search-input input") as HTMLInputElement | null)?.focus();
};

const algoliaHandler = () => {
  _$(".popup-trigger")
    ?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openSearchPopup();
    });

  _$(".popup-btn-close")
    ?.addEventListener("click", () => {
      (_$(".popup") as any).__closePopup?.();
    });

  document.addEventListener("keydown", (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    const isEditable =
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      const popup = _$(".popup");
      if (popup?.classList.contains("show")) {
        (popup as any).__closePopup?.();
      } else {
        openSearchPopup();
      }
    } else if (!isEditable && e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const popup = _$(".popup");
      if (!popup?.classList.contains("show")) {
        e.preventDefault();
        openSearchPopup();
      }
    }
  });
};

if (document.readyState !== "loading") {
  algoliaHandler();
} else {
  document.addEventListener("DOMContentLoaded", algoliaHandler);
}
