if ("serviceWorker" in navigator && window.siteConfig.swPath) {
  const sw = navigator.serviceWorker;
  const url = new URL(window.siteConfig.swPath, location.href);
  const prompt = document.querySelector(".notification-wrapper");
  const controlled = !!sw.controller;
  sw.addEventListener("controllerchange", () => {
    if (controlled && sw.controller?.scriptURL === url.href) location.reload();
  }, { once: true });
  async function register() {
    const current = await sw.getRegistration(url);
    if (current?.scope === new URL(".", url).href &&
        [current.active, current.waiting, current.installing].some(w => w && w.scriptURL !== url.href)) return;
    const reg = await sw.register(url);
    document.querySelector("#notification-update-btn")?.addEventListener("click", () =>
      reg.waiting?.postMessage("skipWaiting"));
    document.querySelector("#notification-close-btn")?.addEventListener("click", () =>
      prompt?.classList.remove("show"));
    const notify = () => prompt?.classList.add("show");
    if (reg.waiting) notify();
    reg.addEventListener("updatefound", () => {
      const next = reg.installing;
      next?.addEventListener("statechange", () => {
        if (next.state === "installed" && controlled) notify();
      });
    });
  }
  register().catch(error => console.warn("Service worker unavailable", error));
}
