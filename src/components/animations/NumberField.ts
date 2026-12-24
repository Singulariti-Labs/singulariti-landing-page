export interface Cursor {
  x: number;
  y: number;
  radius: number;
  power: number;
}
export function createDigitPointer(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const section = canvas.closest("section")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const options = { passive: true, signal };
  const duration = 760;
  let x: number,
    y: number,
    tx: number,
    ty: number,
    started: number,
    moved = -Infinity,
    last = 0;
  function clear() {
    moved = -Infinity;
    last = 0;
  }
  section.addEventListener(
    "pointermove",
    (event) => {
      if (
        event.pointerType === "touch" ||
        reduced.matches ||
        (event.target as Element).closest("a,button")
      )
        return;
      const now = performance.now();
      tx = event.clientX;
      ty = event.clientY;
      if (now - moved >= duration) {
        x = tx;
        y = ty;
        started = now;
      }
      moved = now;
    },
    options,
  );
  section.addEventListener("pointercancel", clear, options);
  window.addEventListener("blur", clear, options);
  document.addEventListener("visibilitychange", clear, options);
  return (surface: HTMLCanvasElement, enabled: boolean): Cursor | null => {
    if (!enabled || reduced.matches) {
      clear();
      return null;
    }
    const now = performance.now(),
      age = now - moved;
    if (age >= duration) return null;
    const follow = 1 - Math.exp(-(now - last) / 52);
    x += (tx - x) * follow;
    y += (ty - y) * follow;
    last = now;
    const box = surface.getBoundingClientRect();
    const t = Math.max(0, (age - 110) / (duration - 110));
    const radius = Math.min(155, Math.max(90, box.width * 0.1));
    const attack = Math.min(1, (now - started) / 110);
    return {
      x: x - box.left,
      y: y - box.top,
      radius,
      power: attack * (2 - attack) * (1 - t * t * (3 - 2 * t)),
    };
  };
}

// The same seeded type and wave as Focus, with quieter edges around Aura.
export function createNumberField(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  edges = false,
) {
  const g = canvas.getContext("2d")!,
    { sin, cos, exp } = Math;
  const pointer = createDigitPointer(canvas, signal);
  const smooth = (n: number) => {
    const x = Math.max(0, Math.min(1, n));
    return x * x * (3 - 2 * x);
  };
  let w = 0,
    h = 0,
    frame = 0,
    light = false,
    paused = true,
    visible = false,
    last = 0,
    time = 0;
  function opacity(x: number, y: number, fade: number) {
    const r = edges
      ? Math.hypot(
          Math.min(x, w - x) / w,
          (y / h - (x < w / 2 ? 0.71 : 0.3)) * 0.53,
        )
      : Math.hypot((x - w * 0.9) / w, ((y - (h / 1.12) * 0.38) * 0.51) / h);
    const wave =
      0.5 + 0.5 * cos(34 * r - 1.1 * time + sin(y * 0.018 + time * 0.32));
    return fade * exp(-r * r * (edges ? 24 : 13)) * (0.09 + 0.34 * wave);
  }
  const edgeFade = (y: number) =>
    smooth((Math.min(y, h - y) / h - 0.025) / 0.21);
  function pattern(cursor: Cursor | null) {
    const step = Math.max(13, Math.min(23, w / 73));
    const start = edges ? 0 : Math.floor((w * 0.48) / step);
    // Both the pointer and each affected digit must be in the resting field.
    if (cursor) {
      const { x, y } = cursor;
      const atPointer =
        x < start * step || x >= w ? 0 : opacity(x, y, edgeFade(y));
      cursor.power *= smooth((atPointer - 0.003) / 0.055);
      if (!cursor.power) cursor = null;
    }
    const ink = light ? "#101010" : "#fff",
      accent = light ? "#5727ab" : "#c5afff";
    g.clearRect(0, 0, w, h);
    g.font = '500 7px "Geist Mono",monospace';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = ink;
    for (let row = 0, y = 6; y < h; row++, y += step) {
      const fade = edgeFade(y);
      if (!fade) continue;
      const near = cursor && Math.abs(y - cursor.y) < cursor.radius;
      for (let col = start; col * step < w; col++) {
        const x = col * step;
        const base = opacity(x, y, fade);
        if (base < 0.003) continue;
        let px = x,
          py = y,
          lift = 0;
        if (cursor && near && Math.abs(x - cursor.x) < cursor.radius) {
          const dx = x - cursor.x,
            dy = y - cursor.y,
            d = Math.hypot(dx, dy) / cursor.radius;
          lift = cursor.power * smooth(1 - d) * smooth((base - 0.003) / 0.08);
          px -= dx * 0.31 * lift;
          py -= dy * 0.31 * lift;
        }
        const a = Math.min(1, base * (1 + 2.5 * lift));
        const seed =
          Math.imul(row + 11, 374761393) ^ Math.imul(col + 17, 668265263);
        const n = Math.imul(seed ^ (seed >>> 13), 1274126177) >>> 0;
        const phase = time * (0.21 + (n % 31) * 0.006) + (n % 991) / 991;
        const digit = (n + Math.floor(phase) * 7) % 10;
        const mix = smooth(((phase % 1) - 0.72) / 0.28);
        if (lift) {
          g.save();
          g.translate(px, py);
          g.scale(1 + lift * 0.35, 1 + lift * 0.35);
          g.fillStyle = accent;
          px = py = 0;
        }
        g.globalAlpha = a * (1 - mix);
        g.fillText(String(digit), px, py);
        if (mix > 0) {
          g.globalAlpha = a * mix;
          g.fillText(String((digit + 7) % 10), px, py);
        }
        if (lift) g.restore();
      }
    }
  }
  function draw() {
    if (w) pattern(pointer(canvas, !paused));
  }
  function tick(now: number) {
    const cursor = pointer(canvas, !paused);
    if (now - last >= (cursor ? 15 : edges ? 65 : 32)) {
      if (last) time += Math.min(80, now - last) * 0.00085;
      last = now;
      pattern(cursor);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (signal.aborted) return;
    cancelAnimationFrame(frame);
    last = 0;
    if (document.hidden || !visible) {
      pointer(canvas, false);
      return;
    }
    draw();
    if (visible && !paused) frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    g.setTransform(scale, 0, 0, scale, 0, 0);
    sync();
  });
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  intersection.observe(canvas);
  document.fonts
    ?.load('500 7px "Geist Mono"', "0123456789")
    .then(sync)
    .catch(() => {});
  document.addEventListener("visibilitychange", sync, { signal });
  signal.addEventListener("abort", () => {
    resize.disconnect();
    intersection.disconnect();
    cancelAnimationFrame(frame);
  });
  return (day: boolean, stop: boolean) => {
    light = day;
    paused = stop;
    sync();
  };
}
