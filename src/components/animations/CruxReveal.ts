import { createNumberField } from "./NumberField";
export function createCrux(section: HTMLElement, signal: AbortSignal) {
  const stage = section.querySelector<HTMLElement>(".crux-stage")!;
  const intro = stage.querySelector<HTMLElement>(".crux-intro")!,
    art = stage.querySelector<HTMLElement>(".crux-art")!;
  const lead = intro.querySelector<HTMLElement>("p")!,
    status = art.querySelector<HTMLElement>(".crux-status")!;
  const details = art.querySelector<HTMLElement>(".crux-details")!;
  const title = details.querySelector<HTMLElement>("h3")!,
    description = details.querySelector<HTMLElement>("p")!;
  const explore = details.querySelector<HTMLElement>(".product-explore")!;
  section.querySelector("dialog")!.setAttribute("closedby", "any");
  const canvas = stage.querySelector<HTMLCanvasElement>("canvas")!,
    field = createNumberField(canvas, signal, true);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const ease = (n: number) => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  let pinned = false,
    visible = false,
    paused = true,
    frame = 0;
  function reveal(el: HTMLElement, value: number, distance: number) {
    el.style.opacity = String(value);
    el.style.transform =
      value === 1 ? "none" : "translateY(" + (1 - value) * distance + "px)";
  }
  function render() {
    frame = 0;
    if (!pinned) return;
    const bounds = section.getBoundingClientRect(),
      height = stage.clientHeight;
    const travel = -bounds.top / Math.max(1, bounds.height - height);
    const progress = clamp(travel);
    const t = paused
      ? progress < 0.32
        ? 0
        : progress < 0.78
          ? 0.65
          : 1
      : progress;
    const beat = (a: number, b: number) => ease((t - a) / (b - a));
    // Mirror the same blur and opacity curve on either side of the reading pause.
    // Start after the headline is on screen and finish before the artwork covers it.
    const distance = paused ? t : Math.max(-travel, 0, travel - 0.175);
    const fade = ease(distance / 0.15);
    lead.style.opacity = String(1 - fade);
    lead.style.filter =
      fade === 0 || paused ? "none" : "blur(" + fade * 8 + "px)";
    const start = stage.clientWidth < height ? 0.47 : 0.26;
    const scale = start + (1 - start) * beat(0.15, 0.65);
    // Keep the lower edge in frame as the poster overtakes the stationary headline.
    const top = Math.max(1 - scale, 1.02 * (1 - beat(0.025, 0.65)));
    const cover = ease((0.64 - top) / 0.25);
    if (canvas.hidden !== (cover === 1)) canvas.hidden = cover === 1;
    canvas.style.opacity = String(
      0.52 *
        (paused ? 1 : ease((0.86 - bounds.top / height) / 0.66)) *
        (1 - cover),
    );
    // Compensate for the scale so the corners stay soft even at thumbnail size.
    const corner =
      Math.min(28, stage.clientWidth * 0.044) * (1 - beat(0.48, 0.65));
    art.style.borderRadius = corner / scale + "px";
    art.style.transform =
      scale === 1
        ? "none"
        : "translate3d(0," + top * 100 + "%,0) scale(" + scale + ")";
    reveal(status, beat(0.65, 0.76), 12);
    reveal(title, beat(0.69, 0.83), 24);
    reveal(description, beat(0.76, 0.92), 22);
    reveal(explore, beat(0.83, 0.96), 18);
    explore.inert = t < 0.94;
  }
  function resize() {
    pinned = !reduced.matches && innerHeight >= 520 && innerWidth >= 320;
    section.classList.toggle("crux-pinned", pinned);
    // Let unusually tall copy flow below the artwork at large text sizes.
    if (pinned) {
      const horizon =
        parseFloat(getComputedStyle(section).getPropertyValue("--horizon")) /
        100;
      if (details.offsetTop >= stage.clientHeight * horizon + 24) {
        render();
        return;
      }
      pinned = false;
      section.classList.remove("crux-pinned");
    }
    for (const el of [canvas, lead, art, status, ...details.children])
      el.removeAttribute("style");
    canvas.hidden = false;
    explore.inert = false;
  }
  const intersection = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) render();
    },
    { rootMargin: "15% 0px" },
  );
  intersection.observe(section);
  window.addEventListener(
    "scroll",
    () => {
      if (visible && pinned && !frame) frame = requestAnimationFrame(render);
    },
    { passive: true, signal },
  );
  window.addEventListener("resize", resize, { signal });
  window.addEventListener("pageshow", resize, { signal });
  document.fonts.ready.then(() => {
    if (!signal.aborted) resize();
  });
  signal.addEventListener("abort", () => {
    intersection.disconnect();
    cancelAnimationFrame(frame);
  });
  return (light: boolean, stop: boolean) => {
    paused = stop || reduced.matches;
    field(light, paused);
    resize();
  };
}
