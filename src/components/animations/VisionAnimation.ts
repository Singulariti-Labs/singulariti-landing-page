import { createNumberField } from "./NumberField";
export function createFocus(section: HTMLElement, signal: AbortSignal) {
  const title = section.querySelector<HTMLElement>("h2")!;
  const copy = title.textContent!.trim();
  title.setAttribute("aria-label", copy);
  const [first, ...rest] = copy.split(" ");
  const letters: HTMLSpanElement[] = [];
  title.replaceChildren(first);
  for (const word of rest) {
    title.append(" ");
    for (const char of word) {
      const span = document.createElement("span");
      span.textContent = char;
      span.style.opacity = "0";
      title.append(span);
      letters.push(span);
    }
  }
  let paused = true;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const smooth = (n: number) => {
    const x = clamp(n);
    return x * x * (3 - 2 * x);
  };
  let progress = 0,
    goal = 0,
    waveFrame = 0,
    started = 0,
    from = 0;
  function paintLetters() {
    const width = 6;
    const edge = progress * (letters.length - 1 + width);
    for (let i = 0; i < letters.length; i++) {
      const distance = edge - i;
      const alpha = paused ? 1 : smooth(distance / 3);
      const heat = paused ? 0 : 1 - smooth((distance - 2) / (width - 2));
      const letter = letters[i];
      const opacity = String(+alpha.toFixed(3));
      const color =
        heat === 0
          ? "inherit"
          : heat === 1
            ? "var(--wave)"
            : "color-mix(in srgb,var(--wave) " +
              (heat * 100).toFixed(1) +
              "%,var(--rest))";
      if (letter.style.opacity !== opacity) letter.style.opacity = opacity;
      if (letter.dataset.tone !== color) {
        letter.style.color = color;
        letter.dataset.tone = color;
      }
    }
  }
  function advance(now: number) {
    const u = clamp((now - started) / (120 + 380 * Math.abs(goal - from)));
    progress = u === 1 ? goal : from + (goal - from) * (1 - (1 - u) ** 2);
    paintLetters();
    waveFrame = u < 1 ? requestAnimationFrame(advance) : 0;
  }
  function reveal() {
    const frame = title.parentElement!;
    const view = window.innerHeight;
    const pin =
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      frame.offsetHeight <= view &&
      view > 460;
    section.classList.toggle("pinned", pin);
    const bounds = section.getBoundingClientRect();
    const unit = pin ? bounds.height / 1.5 : view;
    const next = pin
      ? clamp((0.45 - bounds.top / unit) / 0.75)
      : clamp(1 - bounds.top / (view * 0.45));
    if (next !== goal) {
      from = progress;
      started = performance.now();
      goal = next;
    }
    if (
      paused ||
      goal === progress ||
      (location.hash === "#vision" && next === 1)
    ) {
      cancelAnimationFrame(waveFrame);
      waveFrame = 0;
      progress = goal;
      paintLetters();
    } else if (!waveFrame) waveFrame = requestAnimationFrame(advance);
  }
  let pending = 0;
  function queueReveal() {
    if (signal.aborted) return;
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0;
        reveal();
      });
  }

  window.addEventListener("scroll", queueReveal, { passive: true, signal });
  window.addEventListener("resize", queueReveal, { signal });
  window.addEventListener("pageshow", queueReveal, { signal });
  const observer = new ResizeObserver(queueReveal);
  observer.observe(title);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    cancelAnimationFrame(waveFrame);
    cancelAnimationFrame(pending);
    title.textContent = copy;
  });
  const field = createNumberField(
    section.querySelector<HTMLCanvasElement>("canvas")!,
    signal,
  );
  return (day: boolean, stop: boolean) => {
    paused = stop;
    reveal();
    field(day, stop);
  };
}
