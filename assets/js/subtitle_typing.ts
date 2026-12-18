(() => {
  type SubtitleTypingConfig = {
    strings?: string[];
    typeSpeed?: number;
    backSpeed?: number;
    backDelay?: number;
    startDelay?: number;
    loop?: boolean;
    shuffle?: boolean;
    showCursor?: boolean;
    cursorChar?: string;
    smartBackspace?: boolean;
  };

  const config = (window as any).subtitleTypingConfig as
    | SubtitleTypingConfig
    | undefined;
  const target = document.querySelector<HTMLElement>("#subtitle span");
  if (!target || !config) return;

  const rawStrings = Array.isArray(config.strings)
    ? config.strings.filter((item): item is string => typeof item === "string" && item.length > 0)
    : [];
  if (!rawStrings.length) return;

  const strings = [...rawStrings];
  if (config.shuffle && strings.length > 1) {
    for (let i = strings.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [strings[i], strings[j]] = [strings[j], strings[i]];
    }
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reducedMotion) {
    target.textContent = strings[0];
    return;
  }

  const typeSpeed = Math.max(10, Number(config.typeSpeed) || 100);
  const backSpeed = Math.max(10, Number(config.backSpeed) || 50);
  const backDelay = Math.max(0, Number(config.backDelay ?? 2000));
  const startDelay = Math.max(0, Number(config.startDelay ?? 300));
  const loop = config.loop !== false;
  const showCursor = config.showCursor !== false;
  const cursorChar = config.cursorChar || "|";
  const smartBackspace = Boolean(config.smartBackspace);

  let cursorEl: HTMLSpanElement | null = null;
  if (showCursor) {
    cursorEl = document.createElement("span");
    cursorEl.className = "typed-cursor";
    cursorEl.setAttribute("aria-hidden", "true");
    cursorEl.textContent = cursorChar;
    target.insertAdjacentElement("afterend", cursorEl);
  }

  const units = strings.map((s) => Array.from(s));
  let stringIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let finished = false;
  let timer: number | null = null;
  let stopPrefixLen = 0;

  const commonPrefixLength = (a: string[], b: string[]) => {
    const limit = Math.min(a.length, b.length);
    let len = 0;
    while (len < limit && a[len] === b[len]) {
      len += 1;
    }
    return len;
  };

  const schedule = (fn: () => void, delay: number) => {
    timer = window.setTimeout(fn, delay);
  };

  const step = () => {
    timer = null;
    const current = units[stringIndex];

    if (!deleting) {
      charIndex += 1;
      target.textContent = current.slice(0, charIndex).join("");
      if (charIndex < current.length) {
        schedule(step, typeSpeed);
        return;
      }
      const isLast = stringIndex === units.length - 1;
      if (isLast && !loop) {
        finished = true;
        cursorEl?.classList.add("typed-cursor--idle");
        return;
      }
      const nextIndex = (stringIndex + 1) % units.length;
      stopPrefixLen = smartBackspace
        ? commonPrefixLength(current, units[nextIndex])
        : 0;
      deleting = true;
      schedule(step, backDelay);
      return;
    }

    if (charIndex > stopPrefixLen) {
      charIndex -= 1;
      target.textContent = current.slice(0, charIndex).join("");
      schedule(step, backSpeed);
      return;
    }

    deleting = false;
    stringIndex = (stringIndex + 1) % units.length;
    schedule(step, typeSpeed);
  };

  schedule(step, startDelay);

  window.addEventListener("pagehide", () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  });

  window.addEventListener("pageshow", (event: PageTransitionEvent) => {
    if (event.persisted && !finished && timer === null) {
      schedule(step, deleting ? backSpeed : typeSpeed);
    }
  });
})();
