const getRealPath = (pathname = window.location.pathname, desc = false) => {
  const names = pathname.split("/").filter((name) => {
    name = name.trim();
    return name.length > 0 && name !== "/" && name !== "index.html";
  });
  if (desc) {
    return names[0] || "/";
  } else {
    return names[names.length - 1] || "/";
  }
};

const scrollIntoViewAndWait = (element: HTMLElement) => {
  return new Promise<void>((resolve) => {
    if ("onscrollend" in window) {
      // No scrollend fires if the section is already centered.
      const finish = () => {
        clearTimeout(timer);
        document.removeEventListener("scrollend", finish);
        resolve();
      };
      const timer = window.setTimeout(finish, 1500);
      document.addEventListener("scrollend", finish, { once: true });
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      });
    } else {
      element.scrollIntoView({ block: "start", inline: "nearest" });
      resolve();
    }
  });
};

const scrollToHashTarget = (hash = window.location.hash) => {
  if (!hash || hash === "#") return;

  let targetId = hash.slice(1);
  try {
    targetId = decodeURIComponent(targetId);
  } catch (error) {
    console.warn(`[anchor] invalid hash "${hash}"`, error);
  }

  if (!targetId) return;

  const target = document.getElementById(targetId);
  if (!target) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  target.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
    inline: "nearest",
  });
};

requestAnimationFrame(() => {
  scrollToHashTarget();
});

// anchor
_$$(
  ".article-entry h1>a.header-anchor, .article-entry h2>a.header-anchor, .article-entry h3>a.header-anchor, .article-entry h4>a.header-anchor, .article-entry h5>a.header-anchor, .article-entry h6>a.header-anchor",
).forEach((element) => {
  if (window.siteConfig.icon_font) {
    element.innerHTML = window.siteConfig.anchor_icon
      ? `&#x${window.siteConfig.anchor_icon};`
      : window.siteConfig.anchor_icon === false
        ? ""
        : "&#xe635;";
  } else {
    element.innerHTML = window.siteConfig.anchor_icon
      ? `&#x${window.siteConfig.anchor_icon};`
      : window.siteConfig.anchor_icon === false
        ? ""
        : "&#xf292;";
  }
});

// gallery (auto consecutive images + shortcode)
(() => {
  interface GalleryItem {
    el: HTMLDivElement;
    img: HTMLImageElement;
    link: HTMLAnchorElement | null;
    aspectRatio: number;
  }

  const EXCLUDED_GALLERY_CONTAINERS =
    ".gallery-wall, .friend-item-wrap, .post-link-card, .reimu-music-card, .gamescore-card, .douban-card, .bgm-card, .steam-card, .tmdb-card, table, figcaption";

  const extractConsecutiveImages = (
    p: HTMLParagraphElement,
  ): HTMLImageElement[] | null => {
    if (p.closest(EXCLUDED_GALLERY_CONTAINERS)) return null;
    const imgs: HTMLImageElement[] = [];
    for (const node of Array.from(p.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.textContent && node.textContent.trim() !== "") return null;
      } else if (node.nodeType === Node.COMMENT_NODE) {
        continue;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (el.tagName === "BR") continue;
        if (el.tagName === "IMG") {
          const img = el as HTMLImageElement;
          if (
            img.classList.contains("no-gallery") ||
            !img.getAttribute("src")
          ) {
            return null;
          }
          imgs.push(img);
        } else {
          return null;
        }
      } else {
        return null;
      }
    }
    return imgs.length >= 2 ? imgs : null;
  };

  _$$(".article-entry p").forEach((p) => {
    const imgs = extractConsecutiveImages(p);
    if (!imgs) return;
    const wall = document.createElement("div");
    wall.className = "gallery-wall";
    wall.dataset.reimuGallery = "auto";
    imgs.forEach((img) => wall.appendChild(img));
    p.replaceWith(wall);
  });

  const initGalleryWall = (wall: HTMLElement) => {
    if (wall.dataset.galleryReady === "true") return;
    const sourceImgs = Array.from(wall.querySelectorAll("img")).filter((img) =>
      Boolean(img.getAttribute("src") || img.src),
    );
    if (!sourceImgs.length) return;
    wall.dataset.galleryReady = "true";

    const lightboxEnabled = window.siteConfig?.lightbox !== false;
    let layoutTimer: number | undefined;
    let lastWidth = 0;

    const getDimensions = (img: HTMLImageElement) => {
      const width =
        img.naturalWidth || Number(img.getAttribute("width")) || 0;
      const height =
        img.naturalHeight || Number(img.getAttribute("height")) || 0;
      return { width, height };
    };

    const items: GalleryItem[] = sourceImgs.map((img) => {
      const itemEl = document.createElement("div");
      itemEl.className = "photo-item";

      let link: HTMLAnchorElement | null = null;
      if (lightboxEnabled && !img.classList.contains("no-lightbox")) {
        link = document.createElement("a");
        link.href = img.currentSrc || img.getAttribute("src") || img.src;
        link.target = "_blank";
        link.className = "article-gallery-item";
        link.appendChild(img);
        itemEl.appendChild(link);
      } else {
        itemEl.appendChild(img);
      }

      const { width, height } = getDimensions(img);
      const item: GalleryItem = {
        el: itemEl,
        img,
        link,
        aspectRatio: width > 0 && height > 0 ? width / height : 4 / 3,
      };

      const syncMeta = () => {
        const dims = getDimensions(img);
        if (dims.width > 0 && dims.height > 0) {
          item.aspectRatio = dims.width / dims.height;
          if (item.link) {
            item.link.href = img.currentSrc || img.src;
            item.link.dataset.pswpWidth = String(dims.width);
            item.link.dataset.pswpHeight = String(dims.height);
          }
        }
      };

      syncMeta();
      if (!img.complete || img.naturalWidth === 0) {
        img.addEventListener(
          "load",
          () => {
            syncMeta();
            scheduleLayout(60);
          },
          { once: true },
        );
      }

      return item;
    });

    const renderLayout = () => {
      const screenWidth =
        wall.clientWidth ||
        wall.offsetWidth ||
        Math.max(window.innerWidth - 40, 280);
      lastWidth = screenWidth;

      const isNarrow = screenWidth < 480;
      const targetRowHeight = isNarrow ? 150 : 200;
      const minRowHeight = isNarrow ? 110 : 140;
      const maxRowHeight = isNarrow ? 240 : 320;
      const gap = 10;
      const maxPerRow = 4;

      const rows: GalleryItem[][] = [];
      let row: GalleryItem[] = [];
      let rowWidth = 0;

      items.forEach((item) => {
        const scaledWidth = targetRowHeight * item.aspectRatio;
        const nextWidth = row.length ? rowWidth + gap + scaledWidth : scaledWidth;
        if (row.length === 0 || (nextWidth <= screenWidth && row.length < maxPerRow)) {
          row.push(item);
          rowWidth = nextWidth;
        } else {
          rows.push(row);
          row = [item];
          rowWidth = scaledWidth;
        }
      });
      if (row.length) rows.push(row);

      const fragment = document.createDocumentFragment();
      rows.forEach((currentRow, rowIndex) => {
        const rowDiv = document.createElement("div");
        rowDiv.className = "gallery-row";

        const sumRatio = currentRow.reduce(
          (sum, item) => sum + item.aspectRatio,
          0,
        );
        const availWidth = Math.max(
          screenWidth - gap * (currentRow.length - 1),
          100,
        );
        const justifiedHeight = availWidth / sumRatio;
        const isLastRow = rowIndex === rows.length - 1;
        const fillRow = !isLastRow || justifiedHeight <= maxRowHeight;

        if (fillRow) {
          const rowHeight = Math.round(
            Math.min(maxRowHeight, Math.max(minRowHeight, justifiedHeight)),
          );
          currentRow.forEach((item) => {
            item.el.style.flex = String(item.aspectRatio);
            item.el.style.height = `${rowHeight}px`;
            rowDiv.appendChild(item.el);
          });
        } else {
          const rowHeight = Math.round(
            Math.min(maxRowHeight, targetRowHeight * 1.15),
          );
          currentRow.forEach((item) => {
            const itemWidth = Math.round(rowHeight * item.aspectRatio);
            item.el.style.flex = `0 1 ${itemWidth}px`;
            item.el.style.height = `${rowHeight}px`;
            rowDiv.appendChild(item.el);
          });
        }

        fragment.appendChild(rowDiv);
      });

      wall.replaceChildren(fragment);
    };

    const scheduleLayout = (delay = 120) => {
      clearTimeout(layoutTimer);
      layoutTimer = window.setTimeout(renderLayout, delay);
    };

    renderLayout();

    if (window.ResizeObserver) {
      const observer = new ResizeObserver((entries) => {
        const newWidth = entries[0]?.contentRect.width ?? 0;
        if (newWidth > 0 && Math.abs(newWidth - lastWidth) > 1) {
          scheduleLayout(120);
        }
      });
      observer.observe(wall);
    } else {
      window.addEventListener("resize", () => scheduleLayout(150));
    }
  };

  _$$(".article-entry .gallery-wall").forEach(initGalleryWall);
})();

// lightbox
if (window.siteConfig?.lightbox !== false) {
  (_$$(".article-entry img") as unknown as HTMLImageElement[]).forEach(
    (element) => {
      if (
        element.parentElement?.classList.contains("friend-icon") ||
        element.parentElement?.tagName === "A" ||
        element.classList.contains("no-lightbox")
      )
        return;
      const a = document.createElement("a");
      a.href = element.currentSrc || element.src;
      const syncDimensions = () => {
        const width =
          element.naturalWidth || Number(element.getAttribute("width")) || 0;
        const height =
          element.naturalHeight || Number(element.getAttribute("height")) || 0;
        if (width > 0 && height > 0) {
          a.dataset.pswpWidth = String(width);
          a.dataset.pswpHeight = String(height);
        }
      };
      syncDimensions();
      if (!element.complete || element.naturalWidth === 0) {
        element.addEventListener("load", syncDimensions, { once: true });
      }
      a.target = "_blank";
      a.classList.add("article-gallery-item");
      element.parentNode?.insertBefore(a, element);
      a.appendChild(element);
    },
  );
}

// table wrap
_$$(".article-entry table").forEach((element) => {
  if (element.closest("div.highlight")) return;
  const wrapper = document.createElement("div");
  wrapper.classList.add("table-wrapper");
  element.parentNode?.insertBefore(wrapper, element);
  element.parentNode?.removeChild(element);
  wrapper.appendChild(element);
});

// Mobile nav
let isMobileNavAnim = false;

const toggleMobileNav = () => {
  if (isMobileNavAnim) return;
  isMobileNavAnim = true;
  document.body.classList.toggle("mobile-nav-on");
  _$("#mask")?.classList.toggle("hide", !document.body.classList.contains("mobile-nav-on"));
  setTimeout(() => {
    isMobileNavAnim = false;
  }, 300);
};

const mainNavToggle = _$("#main-nav-toggle");
mainNavToggle?.addEventListener("click", toggleMobileNav);
mainNavToggle?.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleMobileNav();
  }
});

_$("#mask")
  ?.addEventListener("click", () => {
    const popup = _$(".popup");
    if (popup?.classList.contains("show")) {
      (popup as any).__closePopup?.();
      return;
    }
    if (isMobileNavAnim || !document.body.classList.contains("mobile-nav-on"))
      return;
    document.body.classList.remove("mobile-nav-on");
    _$("#mask").classList.add("hide");
  });

_$$(".sidebar-toc-btn").forEach((element) => {
  element.addEventListener("click", function () {
    if (this.classList.contains("current")) return;
    _$$(".sidebar-toc-btn").forEach((element) =>
      element.classList.add("current"),
    );
    _$$(".sidebar-common-btn").forEach((element) =>
      element.classList.remove("current"),
    );
    _$$(".sidebar-toc-sidebar").forEach((element) =>
      element.classList.remove("hidden"),
    );
    _$$(".sidebar-common-sidebar").forEach((element) =>
      element.classList.add("hidden"),
    );
  });
});

_$$(".sidebar-common-btn").forEach((element) => {
  element.addEventListener("click", function () {
    if (this.classList.contains("current")) return;
    _$$(".sidebar-common-btn").forEach((element) =>
      element.classList.add("current"),
    );
    _$$(".sidebar-toc-btn").forEach((element) =>
      element.classList.remove("current"),
    );
    _$$(".sidebar-common-sidebar").forEach((element) =>
      element.classList.remove("hidden"),
    );
    _$$(".sidebar-toc-sidebar").forEach((element) =>
      element.classList.add("hidden"),
    );
  });
});

(() => {
  const rootRealPath = getRealPath(window.location.pathname);
  _$$(".sidebar-menu-link-wrap").forEach((link) => {
    let linkPath = link.querySelector("a")?.getAttribute("href");
    if (linkPath && getRealPath(linkPath) === rootRealPath) {
      link.classList.add("link-active");
    }
  });
})();

// native lazy loading for article images
(_$$(".article-entry img") as unknown as HTMLImageElement[]).forEach(
  (element) => {
    if (!element.getAttribute("loading")) {
      element.loading = "lazy";
    }
    element.decoding = "async";
  },
);

// to top
const sidebarTop = _$(".sidebar-top") as HTMLElement | null;
let isSidebarTopVisible: boolean | null = null;

const setSidebarTopVisibility = (visible: boolean, immediate = false) => {
  if (!sidebarTop || isSidebarTopVisible === visible) return;
  isSidebarTopVisible = visible;
  sidebarTop.style.pointerEvents = visible ? "auto" : "none";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const runAnimate = window.Motion?.animate;
  if (immediate || reduced || !runAnimate) {
    sidebarTop.style.opacity = visible ? "1" : "0";
    sidebarTop.style.transform = visible
      ? "translate3d(0, 0, 0)"
      : "translate3d(0, 12px, 0)";
    return;
  }

  runAnimate(
    sidebarTop,
    { opacity: visible ? 1 : 0, y: visible ? 0 : 12 },
    { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
  );
};

if (sidebarTop) {
  sidebarTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
  setSidebarTopVisibility(document.documentElement.scrollTop >= 10, true);
}

window.addEventListener("scroll", () => {
  setSidebarTopVisibility(document.documentElement.scrollTop >= 10);
}, { passive: true });

// toc
_$$("#mobile-nav .sidebar-toc-wrapper li").forEach((element) => {
  element.addEventListener("click", () => {
    if (isMobileNavAnim || !document.body.classList.contains("mobile-nav-on"))
      return;
    document.body.classList.remove("mobile-nav-on");
    _$("#mask").classList.add("hide");
  });
});

_$$("#mobile-nav .sidebar-menu-link-dummy").forEach((element) => {
  element.addEventListener("click", () => {
    if (isMobileNavAnim || !document.body.classList.contains("mobile-nav-on"))
      return;
    setTimeout(() => {
      document.body.classList.remove("mobile-nav-on");
      _$("#mask").classList.add("hide");
    }, 200);
  });
});

function tocInit() {
  if (!_$("#sidebar")) return;
  const navItems =
    getComputedStyle(_$("#sidebar")!).display === "block"
      ? _$$("#sidebar .sidebar-toc-wrapper li")
      : _$$("#mobile-nav .sidebar-toc-wrapper li");
  if (!navItems.length) return;

  let activeLock = null;

  const anchorScroll = (event, index) => {
    event.preventDefault();
    const target = document.getElementById(
      decodeURI(event.currentTarget.getAttribute("href")).slice(1),
    );
    if (!target) return;
    activeLock = index;
    activateNavByIndex(index);
    scrollIntoViewAndWait(target).then(() => {
      // Lazy-loaded images above the target may shift layout while scrolling.
      const marginTop = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - marginTop) > 16) {
        target.scrollIntoView({ behavior: "auto", block: "start", inline: "nearest" });
      }
      activateNavByIndex(index);
      activeLock = null;
    });
  };

  const sections = [...navItems].map((element, index) => {
    const link = element.querySelector("a");
    link!.addEventListener("click", (e) => anchorScroll(e, index));
    const anchor = document.getElementById(
      decodeURI(link.getAttribute("href")).slice(1),
    );
    if (!anchor) return null;
    const alink = anchor.querySelector("a");
    alink?.addEventListener("click", (e) => anchorScroll(e, index));
    return anchor;
  });

  const activateNavByIndex = (index) => {
    const target = navItems[index];

    if (!target || target.classList.contains("current")) return;

    _$$(".sidebar-toc-wrapper .active").forEach((element) => {
      element.classList.remove("active", "current");
    });

    sections.forEach((element) => {
      element?.classList.remove("active");
    });

    target.classList.add("active", "current");
    sections[index]?.classList.add("active");

    let parent = target.parentNode as HTMLElement;

    while (!parent.matches(".sidebar-toc-sidebar")) {
      if (parent.matches("li")) {
        parent.classList.add("active");
        const t = document.getElementById(
          decodeURI(parent.querySelector("a").getAttribute("href").slice(1)),
        );
        if (t) {
          t.classList.add("active");
        }
      }
      parent = parent.parentNode as HTMLElement;
    }
    // Scrolling to center active TOC element if TOC content is taller than viewport.
    const tocSidebar = _$(".sidebar-toc-sidebar");
    if (tocSidebar && !tocSidebar.classList.contains("hidden")) {
      const tocWrapper = _$(".sidebar-toc-wrapper");
      if (tocWrapper) {
        tocWrapper.scrollTo({
          top:
            tocWrapper.scrollTop + target.offsetTop - tocWrapper.offsetHeight / 2,
          behavior: "smooth",
        });
      }
    }
  };

  const findIndex = (entries) => {
    let index = 0;
    let entry = entries[index];

    if (entry.boundingClientRect.top > 0) {
      index = sections.indexOf(entry.target);
      return index === 0 ? 0 : index - 1;
    }
    for (; index < entries.length; index++) {
      if (entries[index].boundingClientRect.top <= 0) {
        entry = entries[index];
      } else {
        return sections.indexOf(entry.target);
      }
    }
    return sections.indexOf(entry.target);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const index = findIndex(entries) + (window.diffY > 0 ? 1 : 0);
      if (activeLock === null) {
        activateNavByIndex(index);
      }
    },
    {
      rootMargin: "0px 0px -100% 0px",
      threshold: 0,
    },
  );

  sections.forEach((element) => {
    element && observer.observe(element);
  });
}

tocInit();

_$(".sponsor-button")
  ?.addEventListener("click", () => {
    _$(".sponsor-button")?.classList.toggle("active");
    _$(".sponsor-tip")?.classList.toggle("active");
    _$(".sponsor-qr")?.classList.toggle("active");
  });

const hideShareWeixin = (sw: HTMLElement | null) => {
  if (!sw || !sw.classList.contains("active")) return;
  sw.classList.remove("active");
  const duration = Number.parseFloat(getComputedStyle(sw).transitionDuration) || 0;
  if (duration <= 0) {
    sw.style.display = "none";
    return;
  }
  const onEnd = (ev: TransitionEvent) => {
    if (ev.propertyName !== "opacity") return;
    if (!sw.classList.contains("active")) {
      sw.style.display = "none";
    }
    sw.removeEventListener("transitionend", onEnd as EventListener);
  };
  sw.addEventListener("transitionend", onEnd as EventListener);
};

const shareWeixinHandler = (e: MouseEvent) => {
  if (!(e.target instanceof Element)) return;
  if (e.target.closest(".share-icon.icon-weixin")) return;
  hideShareWeixin(_$("#share-weixin") as HTMLElement | null);
};
document.addEventListener("click", shareWeixinHandler);

_$(".share-icon.icon-weixin")
  ?.addEventListener("click", function (e) {
    e.preventDefault();
    const iconPosition = this.getBoundingClientRect();
    const shareWeixin = this.querySelector("#share-weixin");

    if (iconPosition.x - 148 < 0) {
      shareWeixin.style.left = `-${iconPosition.x - 10}px`;
    } else if (iconPosition.x + 172 > window.innerWidth) {
      shareWeixin.style.left = `-${310 - window.innerWidth + iconPosition.x}px`;
    } else {
      shareWeixin.style.left = "-138px";
    }
    if (e.target === this) {
      const el = shareWeixin as HTMLElement;
      if (!el) return;
      if (!el.classList.contains("active")) {
        el.style.display = "block";
        requestAnimationFrame(() => {
          el.classList.add("active");
        });
      } else {
        hideShareWeixin(el);
      }
    }
    // if contains img return
    if (_$(".share-weixin-canvas").children.length) {
      return;
    }
    const loadExternalScript = (info?: { src: string; integrity?: string }) =>
      new Promise<void>((resolve, reject) => {
        if (!info?.src) {
          reject(new Error("Missing share script URL"));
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
        s.onerror = () => reject(new Error(`Failed to load ${info.src}`));
        document.head.appendChild(s);
      });

    const renderWeixinCard = () => {
      if (_$(".share-weixin-canvas").children.length) return;
      const { cover, description, title, author } = window.REIMU_POST;
      (_$("#share-weixin-banner") as HTMLImageElement).src = cover;
      _$("#share-weixin-title").innerText = title;
      _$("#share-weixin-desc").innerText = description.replace(/\s/g, " ");
      _$("#share-weixin-author").innerText = "By: " + author;
      const qrFactory = (window as any).qrcode;
      if (typeof qrFactory !== "function") {
        console.error("qrcode-generator is not loaded.");
        return;
      }
      const qr = qrFactory(0, "M");
      qr.addData(window.REIMU_POST.url);
      qr.make();
      (_$("#share-weixin-qr") as HTMLImageElement).src = qr.createDataURL(4, 2);
      snapdom
        .toPng(_$(".share-weixin-dom"))
        .then((img) => {
          _$(".share-weixin-canvas").appendChild(img);
        })
        .catch(() => {
          // we assume that the error is caused by the browser's security policy
          // so we will remove the banner and try again
          _$("#share-weixin-banner").remove();
          snapdom
            .toPng(_$(".share-weixin-dom"))
            .then((img) => {
              _$(".share-weixin-canvas").appendChild(img);
            })
            .catch(() => {
              console.error("Failed to generate weixin share image.");
            });
        });
    };

    if ((window as any).qrcode && window.snapdom) {
      renderWeixinCard();
    } else {
      const shareScripts = (window as any).REIMU_SHARE_SCRIPTS;
      Promise.all([
        (window as any).qrcode ? Promise.resolve() : loadExternalScript(shareScripts?.qrcode),
        window.snapdom ? Promise.resolve() : loadExternalScript(shareScripts?.snapdom),
      ])
        .then(renderWeixinCard)
        .catch((err) => {
          console.error("Failed to load weixin share scripts.", err);
        });
    }
  });

const imgElement = _$("#header > img") as HTMLImageElement;
if (imgElement?.src || imgElement?.style.background) {
  window.bannerElement = imgElement;
} else {
  window.bannerElement = _$("#header > picture img") as HTMLImageElement;
}

window.generateSchemeHandler?.();

// KaTeX tag overflow
// https://github.com/KaTeX/KaTeX/issues/1983
const katexTagOverflowHandler = () => {
  _$$(".katex-display").forEach((elem) => {
    const ts = elem.querySelectorAll(".tag");
    const eqns = elem.querySelectorAll(".base");
    if (ts.length === 0 || eqns.length === 0) return;
    const t = ts[0] as HTMLElement;
    const lastEqn = eqns[eqns.length - 1] as HTMLElement;
    const firstEqn = eqns[0] as HTMLElement;
    if (lastEqn.getBoundingClientRect().right > t.getBoundingClientRect().left) {
      t.classList.add("tag-overflowed");
    } else if (firstEqn.getBoundingClientRect().left - elem.getBoundingClientRect().left >= t.offsetWidth / 2) {
      t.classList.remove("tag-overflowed");
    }
  });
};

window.addEventListener("resize", katexTagOverflowHandler);
window.katexTagOverflowHandler = katexTagOverflowHandler;

// Homepage 3D category carousel: supports "coverflow" (default) and "cube" modes driven by Motion
(() => {
  const carousel = _$(".home-categories-carousel") as HTMLElement | null;
  if (!carousel) return;

  const track = carousel.querySelector<HTMLElement>(".home-categories-track");
  const pivot = carousel.querySelector<HTMLElement>(".home-categories-pivot");
  const ring = carousel.querySelector<HTMLElement>(".home-categories-ring");
  const dotsWrap = carousel.querySelector<HTMLElement>(".home-categories-dots");
  const prevBtn = carousel.querySelector<HTMLButtonElement>(
    ".home-categories-arrow.prev",
  );
  const nextBtn = carousel.querySelector<HTMLButtonElement>(
    ".home-categories-arrow.next",
  );
  if (!track || !pivot || !ring || !dotsWrap) return;

  const cards = Array.from(
    ring.querySelectorAll<HTMLElement>(".post-categories-wrap"),
  );
  const total = cards.length;
  if (!total) return;

  if (total === 1) {
    cards[0].classList.add("is-center");
    prevBtn?.classList.add("is-hidden");
    nextBtn?.classList.add("is-hidden");
    dotsWrap.classList.add("is-hidden");
    return;
  }

  const mode = carousel.dataset.carouselStyle === "cube" ? "cube" : "coverflow";
  const carouselCfg = window.siteConfig?.home_categories;
  const autoplayEnabled = carouselCfg?.autoplay !== false;
  const AUTOPLAY_MS = Math.max(1000, Number(carouselCfg?.interval) || 4500);
  const EASE_CAROUSEL: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const stepAngle = 360 / total;
  let activeIndex = 0;
  let cumulativeStep = 0;
  let currentDeg = 0;
  let prevOffsets: number[] = new Array(total).fill(0);
  let paused = false;
  let timer: number | null = null;
  let animGen = 0;
  let pointerStartX: number | null = null;
  let pointerStartY: number | null = null;

  // Build 1 dot per category
  dotsWrap.innerHTML = "";
  dotsWrap.classList.remove("is-hidden");
  prevBtn?.classList.remove("is-hidden");
  nextBtn?.classList.remove("is-hidden");

  const itemFallback = window.siteConfig?.i18n?.carousel_item || "Category";
  cards.forEach((card, idx) => {
    const label =
      card.querySelector("h2")?.textContent?.trim() || `${itemFallback} ${idx + 1}`;
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "home-categories-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("title", label);
    dot.setAttribute("aria-label", label);
    dot.addEventListener("click", () => {
      goToIndex(idx, true);
      startAutoplay();
    });
    dotsWrap.appendChild(dot);

    // Clicking a side card brings it cleanly to center; clicking center opens the category
    const link = card.querySelector<HTMLAnchorElement>(".post-link");
    if (link) {
      link.addEventListener("click", (ev) => {
        if (idx !== activeIndex) {
          ev.preventDefault();
          goToIndex(idx, true);
          startAutoplay();
        }
      });
    }
  });

  const syncStates = () => {
    cards.forEach((card, idx) => {
      card.classList.toggle("is-center", idx === activeIndex);
    });
    const dots = dotsWrap.querySelectorAll<HTMLButtonElement>(
      ".home-categories-dot",
    );
    dots.forEach((dot, idx) => {
      const isActive = idx === activeIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  };

  // --- Mode 1: Rigid 3D Prism / Desktop Cube ---
  const layoutCubePrism = () => {
    const cardWidth = cards[0].offsetWidth || 380;
    const faceGap = 24;
    const effectiveSides = Math.max(total, 4);
    const radius = Math.round(
      (cardWidth + faceGap) / (2 * Math.tan(Math.PI / effectiveSides)),
    );

    pivot.style.transform = `translateZ(${-radius}px)`;
    cards.forEach((card, idx) => {
      card.style.transform = `rotateY(${idx * stepAngle}deg) translateZ(${radius}px)`;
      card.style.opacity = "";
      card.style.zIndex = "";
      card.style.pointerEvents = "";
    });
  };

  const renderCube = (animate: boolean) => {
    const fromDeg = currentDeg;
    const targetDeg = -cumulativeStep * stepAngle;
    currentDeg = targetDeg;
    syncStates();

    animGen += 1;
    const myGen = animGen;
    const motionAnimate = window.Motion?.animate;

    if (!animate || prefersReducedMotion || !motionAnimate) {
      ring.style.transform = `rotateY(${targetDeg}deg)`;
      return;
    }

    const controls = motionAnimate(
      ring,
      { rotateY: [fromDeg, targetDeg] },
      { duration: 0.68, ease: EASE_CAROUSEL },
    );
    const commitFinal = () => {
      if (myGen !== animGen) return;
      ring.style.transform = `rotateY(${targetDeg}deg)`;
    };
    if (controls?.finished?.then) {
      controls.finished.then(commitFinal).catch(() => {});
    }
  };

  // --- Mode 2: Soft Concave 3D CoverFlow (Default) ---
  const getCircularOffset = (idx: number, center: number) => {
    let diff = idx - center;
    const half = total / 2;
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
  };

  const getCoverflowPose = (offset: number, cardWidth: number) => {
    const abs = Math.abs(offset);
    const sign = Math.sign(offset);

    if (abs === 0) {
      return {
        transform: "translate3d(0px, 0px, 0px) rotateY(0deg) scale(1)",
        opacity: 1,
        zIndex: 30,
        interactive: true,
      };
    }

    if (abs === 1) {
      const tx = Math.round(sign * cardWidth * 0.72);
      const rot = -sign * 28;
      return {
        transform: `translate3d(${tx}px, 0px, -120px) rotateY(${rot}deg) scale(0.86)`,
        opacity: 0.78,
        zIndex: 20,
        interactive: true,
      };
    }

    if (abs === 2) {
      const tx = Math.round(sign * cardWidth * 1.24);
      const rot = -sign * 42;
      return {
        transform: `translate3d(${tx}px, 0px, -240px) rotateY(${rot}deg) scale(0.72)`,
        opacity: 0.24,
        zIndex: 10,
        interactive: false,
      };
    }

    const tx = Math.round((sign || 1) * cardWidth * 1.55);
    const rot = -(sign || 1) * 52;
    return {
      transform: `translate3d(${tx}px, 0px, -320px) rotateY(${rot}deg) scale(0.62)`,
      opacity: 0,
      zIndex: 1,
      interactive: false,
    };
  };

  const renderCoverflow = (animate: boolean) => {
    animGen += 1;
    const myGen = animGen;
    const cardWidth = cards[0].offsetWidth || 380;
    const motionAnimate = window.Motion?.animate;
    const nextOffsets: number[] = [];

    cards.forEach((card, idx) => {
      const offset = getCircularOffset(idx, activeIndex);
      nextOffsets.push(offset);
      const pose = getCoverflowPose(offset, cardWidth);

      card.style.zIndex = String(pose.zIndex);
      card.style.pointerEvents = pose.interactive ? "auto" : "none";

      if (!animate || prefersReducedMotion || !motionAnimate) {
        card.style.transform = pose.transform;
        card.style.opacity = String(pose.opacity);
        return;
      }

      const wrappedBehind = Math.abs(offset - prevOffsets[idx]) > 1.5;
      if (wrappedBehind) {
        const entrySide = offset > 0 ? offset + 1 : offset - 1;
        const entryPose = getCoverflowPose(entrySide, cardWidth);
        card.style.transform = entryPose.transform;
        card.style.opacity = "0";
      }

      const controls = motionAnimate(
        card,
        { transform: pose.transform, opacity: pose.opacity },
        { duration: 0.56, ease: EASE_CAROUSEL },
      );
      const commitFinal = () => {
        if (myGen !== animGen) return;
        card.style.transform = pose.transform;
        card.style.opacity = String(pose.opacity);
      };
      if (controls?.finished?.then) {
        controls.finished.then(commitFinal).catch(() => {});
      }
    });

    prevOffsets = nextOffsets;
    syncStates();
  };

  const render = (animate: boolean) => {
    if (mode === "cube") {
      renderCube(animate);
    } else {
      renderCoverflow(animate);
    }
  };

  const stepBy = (delta: number, animate: boolean) => {
    cumulativeStep += delta;
    activeIndex = ((cumulativeStep % total) + total) % total;
    render(animate);
  };

  const goToIndex = (targetIdx: number, animate: boolean) => {
    let delta = targetIdx - activeIndex;
    const half = total / 2;
    if (delta > half) delta -= total;
    if (delta < -half) delta += total;
    stepBy(delta, animate);
  };

  const stopAutoplay = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (!autoplayEnabled || prefersReducedMotion || paused || document.hidden) return;
    timer = window.setInterval(() => {
      stepBy(1, true);
    }, AUTOPLAY_MS);
  };

  const onPrev = () => {
    stepBy(-1, true);
    startAutoplay();
  };
  const onNext = () => {
    stepBy(1, true);
    startAutoplay();
  };
  const onPause = () => {
    paused = true;
    stopAutoplay();
  };
  const onResume = () => {
    paused = false;
    startAutoplay();
  };
  const onVisibility = () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  };
  const onResize = () => {
    if (mode === "cube") {
      layoutCubePrism();
    }
    render(false);
  };
  const onPointerDown = (ev: PointerEvent) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    pointerStartX = ev.clientX;
    pointerStartY = ev.clientY;
    onPause();
  };
  const onPointerUp = (ev: PointerEvent) => {
    if (pointerStartX === null || pointerStartY === null) return;
    const dx = ev.clientX - pointerStartX;
    const dy = ev.clientY - pointerStartY;
    pointerStartX = null;
    pointerStartY = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stepBy(dx < 0 ? 1 : -1, true);
    }
    onResume();
  };

  prevBtn?.addEventListener("click", onPrev);
  nextBtn?.addEventListener("click", onNext);
  carousel.addEventListener("pointerenter", onPause);
  carousel.addEventListener("pointerleave", onResume);
  carousel.addEventListener("focusin", onPause);
  carousel.addEventListener("focusout", onResume);
  track.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  let resizeObserver: ResizeObserver | null = null;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(track);
  } else {
    window.addEventListener("resize", onResize);
  }

  if (mode === "cube") {
    layoutCubePrism();
  } else {
    prevOffsets = cards.map((_, idx) => getCircularOffset(idx, 0));
  }
  render(false);
  startAutoplay();
})();

// Preload full-resolution article banner on card hover/focus (Option 2)
(() => {
  const conn = (navigator as any).connection;
  if (conn?.saveData) return;

  const preloaded = new Set<string>();

  const preloadBanner = (card: HTMLElement) => {
    const url = card.dataset.bannerPreload;
    if (!url || preloaded.has(url)) return;
    preloaded.add(url);

    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = url;
    if (card.dataset.bannerCors === "anonymous") {
      link.crossOrigin = "anonymous";
    }
    document.head.appendChild(link);
  };

  _$$(".post-wrap[data-banner-preload]").forEach((card) => {
    const el = card as HTMLElement;
    const trigger = () => preloadBanner(el);
    el.addEventListener("pointerenter", trigger, { once: true });
    el.addEventListener("focusin", trigger, { once: true });
  });
})();

// Defensive fallback: if an external image host lacks CORS headers or has stale no-cors cache, retry once without crossorigin
(() => {
  const recoverCorsImg = (target: HTMLImageElement) => {
    if (!target.hasAttribute("crossorigin") || target.dataset.corsFallback) {
      return;
    }
    target.dataset.corsFallback = "1";
    const src = target.getAttribute("src");
    target.removeAttribute("crossorigin");
    if (src) {
      target.src = src;
    }
  };

  document.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      if (target instanceof HTMLImageElement) {
        recoverCorsImg(target);
      }
    },
    true,
  );

  // Catch any images that already failed before this script executed
  _$$("img[crossorigin]").forEach((node) => {
    const img = node as HTMLImageElement;
    if (img.complete && img.naturalWidth === 0) {
      recoverCorsImg(img);
    }
  });
})();

// Tabbed sidebar widget card (sliding indicator + Motion panel transition)
(() => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  _$$(".widget-tabs-card").forEach((node) => {
    const card = node as HTMLElement;
    const header = card.querySelector<HTMLElement>(".widget-tabs-header");
    const indicator = card.querySelector<HTMLElement>(".widget-tabs-indicator");
    const buttons = Array.from(
      card.querySelectorAll<HTMLButtonElement>(".widget-tab-btn"),
    );
    const panels = Array.from(
      card.querySelectorAll<HTMLElement>(".widget-tab-panel"),
    );
    if (!header || buttons.length === 0) return;

    const positionIndicator = (activeBtn: HTMLButtonElement, immediate = false) => {
      if (!indicator) return;
      const offsetX = activeBtn.offsetLeft - 6;
      const width = activeBtn.offsetWidth;
      if (immediate) {
        const prevTransition = indicator.style.transition;
        indicator.style.transition = "none";
        indicator.style.width = `${width}px`;
        indicator.style.transform = `translate3d(${offsetX}px, 0, 0)`;
        void indicator.offsetWidth;
        indicator.style.transition = prevTransition;
      } else {
        indicator.style.width = `${width}px`;
        indicator.style.transform = `translate3d(${offsetX}px, 0, 0)`;
      }
    };

    const activate = (targetId: string, animatePanel = true) => {
      let activeBtn = buttons[0];
      buttons.forEach((btn) => {
        const isTarget = btn.dataset.widgetTab === targetId;
        btn.classList.toggle("is-active", isTarget);
        btn.setAttribute("aria-selected", isTarget ? "true" : "false");
        if (isTarget) activeBtn = btn;
      });
      positionIndicator(activeBtn, !animatePanel);

      panels.forEach((panel) => {
        const isTarget = panel.dataset.widgetPanel === targetId;
        if (isTarget) {
          panel.hidden = false;
          panel.classList.add("is-active");
          if (animatePanel && !reducedMotion && window.Motion?.animate) {
            window.Motion.animate(
              panel,
              { opacity: [0, 1], y: [8, 0] },
              { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
            );
          }
        } else {
          panel.hidden = true;
          panel.classList.remove("is-active");
        }
      });
    };

    const onClick = (e: Event) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
        ".widget-tab-btn",
      );
      if (!btn || btn.classList.contains("is-active")) return;
      const targetId = btn.dataset.widgetTab;
      if (targetId) activate(targetId, true);
    };

    header.addEventListener("click", onClick);

    const syncIndicator = () => {
      const current =
        buttons.find((b) => b.classList.contains("is-active")) || buttons[0];
      if (current) positionIndicator(current, true);
    };

    requestAnimationFrame(syncIndicator);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncIndicator);
      ro.observe(header);
    } else {
      window.addEventListener("resize", syncIndicator);
    }

  });
})();

// Reading progress bar
(() => {
  const bar = document.getElementById("reading-progress");
  const article = document.querySelector<HTMLElement>(".article-entry");
  if (!bar || !article) return;

  let rafId = 0;

  const update = () => {
    const articleTop = article.getBoundingClientRect().top + window.scrollY;
    const articleBottom = articleTop + article.offsetHeight;
    const scrollable = articleBottom - window.innerHeight;

    if (scrollable <= 0) {
      bar.style.opacity = "0";
      bar.style.transform = "scaleX(0)";
      return;
    }

    bar.style.opacity = "1";
    const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
    bar.style.transform = `scaleX(${progress})`;
  };

  const scheduleUpdate = () => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      update();
    });
  };

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });

  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(article);
  }

  update();
})();
