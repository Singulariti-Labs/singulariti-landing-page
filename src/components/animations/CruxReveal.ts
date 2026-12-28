import { createNumberField } from "./NumberField";

function smooth(start: number, end: number, progress: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function createCrux(section: HTMLElement, signal: AbortSignal) {
  const stage = section.querySelector<HTMLElement>(".crux-stage")!;
  const intro = stage.querySelector<HTMLElement>(".crux-intro")!;
  const art = stage.querySelector<HTMLElement>(".crux-art")!;
  const product = art.querySelector<HTMLElement>(".crux-product")!;
  const computer = stage.querySelector<HTMLElement>(".crux-computer")!;
  const profile = computer.querySelector<HTMLElement>(".crux-profile")!;
  const details = computer.querySelector<HTMLElement>(".crux-details")!;
  const canvas = intro.querySelector<HTMLCanvasElement>("canvas")!;
  const model = art.querySelector<HTMLCanvasElement>(".crux-model")!;
  const graphite = art.querySelector<HTMLImageElement>(".crux-graphite")!;
  const field = createNumberField(canvas, signal, true);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let studio: Awaited<ReturnType<typeof import("./CruxStudio").createStudio>> | undefined;
  let requestedStudio = false;
  let pinned = false;
  let visible = false;
  let scrollFrame = 0;
  let drawFrame = 0;
  let previous = 0;
  let light = 0;
  let targetLight = 0;
  let drag = 0;
  let yaw = 0;
  let centerX = 0;
  let centerY = 0;

  function expose(value: number) {
    light = value;
    // The upper bevel catches the key first. Keep the floor in shadow until
    // the light reaches the pedestal, then bring up the reflected fill.
    graphite.style.setProperty("--key", `${-14 + 136 * light}%`);
    const fill = .12 * smooth(0, .65, light) + .88 * smooth(.66, 1, light);
    graphite.style.setProperty("--fill", String(fill));
    model.tabIndex = light === 1 ? 0 : -1;
    if (light < 1) {
      drag = yaw = 0;
      model.classList.remove("is-rotating");
    }
  }

  function draw(now: number) {
    drawFrame = 0;
    if (!visible || document.hidden) return;
    const dt = previous ? Math.min(64, now - previous) : 16;
    const follow = pinned ? 1 - Math.exp(-dt / 85) : 1;
    previous = now;
    if (light !== targetLight) {
      const delta = targetLight - light;
      expose(Math.abs(delta) < .001 ? targetLight : light + delta * follow);
    }
    // Only replace the photograph when the visitor deliberately rotates Crux.
    if (studio && !model.hidden && light === 1 && (drag || yaw)) {
      yaw = Math.abs(drag - yaw) < .0001 ? drag : yaw + (drag - yaw) * follow;
      studio.draw(yaw, .16 * smooth(0, .55, Math.abs(yaw)), 1);
      model.classList.toggle("is-rotating", yaw !== 0);
    }
    if (light !== targetLight || yaw !== drag) redraw();
  }

  function redraw() {
    if (!drawFrame && visible) drawFrame = requestAnimationFrame(draw);
  }

  async function load() {
    try {
      const [{ createStudio }, response] = await Promise.all([
        import("./CruxStudio"),
        fetch("/crux.glb", { signal }),
      ]);
      if (!response.ok || signal.aborted) return;
      const bytes = await response.arrayBuffer();
      if (signal.aborted) return;
      const scene = await createStudio(model, bytes);
      if (signal.aborted) {
        scene.dispose();
        return;
      }
      studio = scene;
      model.hidden = false;
      scene.resize();
    } catch (error) {
      if (!signal.aborted) console.warn("Crux rotation unavailable", error);
      model.hidden = true;
    }
  }

  const visibility = new IntersectionObserver(([entry]) => {
    section.classList.toggle("crux-immersive", entry.intersectionRatio >= .98);
    visible = entry.intersectionRatio > 0;
    if (visible && !requestedStudio) {
      // Fetch the second photo during the first reveal, before it scrolls onscreen.
      profile.querySelector("img")!.loading = "eager";
      requestedStudio = true;
      if (model.getContext("webgl2", { alpha: false })) void load();
    }
    previous = 0;
    redraw();
  }, { threshold: [.001, .98] });
  visibility.observe(art);

  function render() {
    scrollFrame = 0;
    if (!pinned) return;
    const bounds = section.getBoundingClientRect();
    const height = stage.clientHeight;
    if (bounds.top > height || bounds.bottom < 0) return;
    // Keep the original 390svh reveal, then use 210svh for the second view.
    const travel = -bounds.top / Math.max(1, bounds.height - height);
    const progress = travel / .65;
    const fade = smooth(.075, .17, progress);
    intro.style.opacity = String(1 - fade);
    canvas.hidden = fade === 1;
    art.hidden = progress < .10;
    art.style.opacity = String(smooth(.10, .18, progress));
    art.classList.toggle("led-on", progress >= .18);
    // Hold the unlit face, then allow about 1.6 screens for the exposure.
    targetLight = Math.max(0, Math.min(1, (progress - .50) / .41));
    if (targetLight !== light) redraw();

    const scene = (travel - .65) / .35;
    // Let the small profile enter over the front view before it grows.
    const rise = smooth(0, .50, scene);
    const grow = smooth(.15, .50, scene);
    const shift = smooth(.55, .79, scene);
    const copy = smooth(.79, .94, scene);
    const exit = smooth(.025, .24, scene);
    product.style.opacity = String(1 - exit);
    product.style.filter = exit > 0 && exit < 1 ? `blur(${16 * exit}px)` : "none";
    product.inert = scene > 0;
    computer.style.visibility = scene > 0 ? "visible" : "hidden";
    const x = centerX * (1 - shift);
    const y = centerY * (1 - shift) + height * .61 * (1 - rise);
    profile.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${.25 + .75 * grow})`;
    profile.style.setProperty("--floor-opacity", String(smooth(.16, .21, scene)));
    details.style.opacity = String(copy);
    details.style.filter = copy === 1 ? "none" : `blur(${12 * (1 - copy)}px)`;
    details.inert = copy < .5;
  }

  let startX = 0;
  let startDrag = 0;
  model.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || light !== 1) return;
    model.setPointerCapture(event.pointerId);
    startX = event.clientX;
    startDrag = drag;
  }, { signal });
  model.addEventListener("pointermove", (event) => {
    if (light !== 1 || !event.isPrimary || !model.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - startX;
    if (!drag && Math.abs(dx) < 5) return;
    drag = startDrag + dx * 5 / model.clientWidth;
    redraw();
  }, { signal });
  model.addEventListener("keydown", (event) => {
    if (light !== 1 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    drag += direction * Math.PI / 8;
    redraw();
  }, { signal });

  function resize() {
    pinned = !reduced.matches;
    section.classList.toggle("crux-pinned", pinned);
    if (pinned) {
      // Measure the untransformed grid position, including the stacked phone layout.
      centerX = (stage.clientWidth - profile.offsetWidth) / 2 - profile.offsetLeft;
      centerY = (stage.clientHeight - profile.offsetHeight) / 2 - profile.offsetTop;
      render();
    } else {
      product.style.removeProperty("opacity");
      product.style.removeProperty("filter");
      product.inert = false;
      computer.style.removeProperty("visibility");
      profile.style.removeProperty("transform");
      profile.style.removeProperty("--floor-opacity");
      details.style.removeProperty("opacity");
      details.style.removeProperty("filter");
      details.inert = false;
      intro.style.removeProperty("opacity");
      art.hidden = false;
      art.style.removeProperty("opacity");
      canvas.hidden = false;
      targetLight = 1;
      expose(1);
    }
    studio?.resize();
    redraw();
  }

  window.addEventListener("scroll", () => {
    if (pinned && !scrollFrame) scrollFrame = requestAnimationFrame(render);
  }, { passive: true, signal });
  window.addEventListener("resize", resize, { signal });
  window.addEventListener("pageshow", resize, { signal });
  document.addEventListener("visibilitychange", redraw, { signal });
  model.addEventListener("webglcontextlost", () => {
    model.hidden = true;
    model.classList.remove("is-rotating");
    drag = yaw = 0;
  }, { signal });
  model.addEventListener("webglcontextrestored", () => {
    if (!studio) return;
    model.hidden = false;
    resize();
  }, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(drawFrame);
    cancelAnimationFrame(scrollFrame);
    visibility.disconnect();
    studio?.dispose();
  });
  expose(0);
  return (lightTheme: boolean, stop: boolean) => {
    field(lightTheme, stop);
    resize();
  };
}
