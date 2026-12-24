import { createNumberField } from "./NumberField";
export function createAura(section: HTMLElement, signal: AbortSignal) {
  const stage = section.querySelector<HTMLElement>(".aura-stage")!;
  const [opening, withAura] =
    stage.querySelectorAll<HTMLElement>(".aura-lead p");
  const copy = stage.querySelector<HTMLElement>(".aura-copy")!,
    mark = stage.querySelector<HTMLElement>(".aura-mark")!;
  const canvas = stage.querySelector<HTMLCanvasElement>("canvas")!,
    field = createNumberField(canvas, signal, true);
  const explore = stage.querySelector<HTMLElement>(".aura-explore")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const ease = (x: number) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  let paused = true,
    visible = false,
    frame = 0;
  let layout: {
    dx: number;
    dy: number;
    height: number;
    diameter: number;
    contact: number;
    stacked: boolean;
  } | null = null;

  function render() {
    frame = 0;
    if (!layout) return;
    const { dx, dy, height, diameter, contact, stacked } = layout;
    const bounds = section.getBoundingClientRect();
    const progress =
      clamp(-bounds.top / Math.max(1, bounds.height - height)) * 3;
    const t = paused ? Math.round(progress) : progress;
    const beat = (a: number, b: number) => ease((t - a) / (b - a));
    const entry = paused ? 1 : ease((0.86 - bounds.top / height) / 0.66);
    const leave = beat(0.2, 0.63),
      words = beat(0.43, 0.86);
    const lift = beat(1.08, 1.94),
      shift = beat(2.08, 2.86),
      show = beat(2.32, 2.94);
    // Blur the stationary words only when the top arc reaches them.
    const distance = (1 - lift) * (height * 0.52 + diameter / 2);
    const cover = ease(1 - distance / contact);
    opening.style.opacity = String(entry * (1 - leave));
    opening.style.transform = "translateY(" + -18 * leave + "px)";
    opening.style.filter =
      entry === 1 && !leave
        ? "none"
        : "blur(" + (1 - entry + leave) * 8 + "px)";
    withAura.style.opacity = String(words * (1 - cover));
    withAura.style.transform = "translateY(" + (1 - words) * 18 + "px)";
    withAura.style.filter =
      cover > 0 && cover < 1
        ? "blur(" + cover * Math.min(19, innerWidth * 0.019) + "px)"
        : "none";
    mark.style.opacity = String(beat(1.08, 1.5));
    mark.style.transform =
      "translate3d(" +
      dx * (1 - shift) +
      "px," +
      (dy * (1 - shift) + distance) +
      "px,0) scale(" +
      (1.08 - 0.08 * shift) +
      ")";
    copy.style.opacity = String(show);
    copy.style.transform = "translateY(" + (1 - show) * 24 + "px)";
    canvas.style.opacity = String(
      entry * (0.64 - 0.29 * shift) * (stacked ? 0.75 : 1),
    );
    explore.inert = t < 2.85;
  }
  function resize() {
    const pin = !reduced.matches && innerHeight >= 520 && innerWidth >= 320;
    section.classList.toggle("aura-pinned", pin);
    layout = null;
    if (pin) {
      const height = stage.clientHeight,
        width = stage.clientWidth;
      const stacked = copy.offsetWidth === width;
      // The master occupies 496 of the 590 SVG units, centered within its frame.
      const radius = (mark.offsetWidth * 248) / 590;
      const textTop = copy.offsetTop - copy.offsetHeight / 2;
      const fits =
        textTop >= (stacked ? mark.offsetTop + radius + 12 : 20) &&
        textTop + copy.offsetHeight < height - 76 &&
        opening.offsetHeight < height - 150;
      if (fits) {
        layout = {
          height,
          stacked,
          dx: width / 2 - mark.offsetLeft,
          dy: height * 0.48 - mark.offsetTop,
          diameter: 2 * radius * 1.08,
          contact: radius * 1.08 + withAura.offsetHeight / 2,
        };
        render();
        return;
      }
    }
    section.classList.remove("aura-pinned");
    for (const el of [opening, withAura, copy, mark]) {
      el.style.removeProperty("opacity");
      el.style.removeProperty("filter");
      el.style.removeProperty("transform");
    }
    canvas.style.removeProperty("opacity");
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
      if (visible && layout && !frame) frame = requestAnimationFrame(render);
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
