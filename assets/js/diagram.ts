// Keep the diagram responsive, using SVG coordinates for both touch and mouse.
window.reimuDiagram = (svg: SVGSVGElement) => {
  const view = svg.viewBox.baseVal;
  if (!view.width || !view.height) return;
  const initial = [view.x, view.y, view.width, view.height];
  const pointers = new Map<number, { x: number; y: number }>();
  const set = (x: number, y: number, w: number, h: number) =>
    svg.setAttribute("viewBox", [x, y, w, h].join(" "));
  const reset = () => svg.setAttribute("viewBox", initial.join(" "));
  const project = (x: number, y: number) =>
    new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()!.inverse());
  function zoom(factor: number, x = view.x + view.width / 2, y = view.y + view.height / 2) {
    const scale = Math.min(12, Math.max(0.5, initial[2] / view.width * factor));
    const ratio = initial[2] / scale / view.width;
    set(x + (view.x - x) * ratio, y + (view.y - y) * ratio, view.width * ratio, view.height * ratio);
  }
  svg.style.touchAction = "none";
  svg.style.cursor = "grab";
  svg.setAttribute("height", String(Math.max(initial[3], 80)));
  const labels = window.siteConfig?.i18n?.diagram;
  const controls = document.createElement("div");
  controls.style.cssText = "display:flex;justify-content:end;gap:6px;margin-top:4px";
  for (const [label, action] of [["−", () => zoom(0.8)], ["↺", reset], ["+", () => zoom(1.25)]] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute(
      "aria-label",
      label === "+"
        ? labels?.zoom_in || "Zoom in"
        : label === "−"
          ? labels?.zoom_out || "Zoom out"
          : labels?.reset || "Reset zoom",
    );
    button.style.cssText = "width:32px;height:32px;border:1px solid currentColor;border-radius:8px;background:transparent;color:var(--color-link);cursor:pointer";
    button.addEventListener("click", action);
    controls.append(button);
  }
  svg.after(controls);
  svg.addEventListener("wheel", e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const pos = project(e.clientX, e.clientY);
    zoom(Math.exp(-Math.sign(e.deltaY) * 0.16), pos.x, pos.y);
  }, { passive: false });
  svg.addEventListener("dblclick", reset);
  const gesture = () => {
    const [a, b = a] = pointers.values();
    return { center: project((a.x + b.x) / 2, (a.y + b.y) / 2), span: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  svg.addEventListener("pointerdown", e => {
    if (e.button !== 0 || pointers.size >= 2 || (e.target as Element).closest("a")) return;
    svg.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    svg.style.cursor = "grabbing";
  });
  svg.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    const before = gesture();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = gesture();
    set(view.x + before.center.x - after.center.x, view.y + before.center.y - after.center.y, view.width, view.height);
    if (before.span && after.span) zoom(after.span / before.span, before.center.x, before.center.y);
  });
  svg.addEventListener("lostpointercapture", e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) svg.style.cursor = "grab";
  });
};
