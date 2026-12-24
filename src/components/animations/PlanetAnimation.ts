import tideLoop from "../../assets/tide-loop.mp4";
export function createProblem(root: HTMLElement, signal: AbortSignal) {
  const title = root.querySelector<HTMLElement>("#problem-title span")!,
    stage = root.querySelector<HTMLElement>(".planet-stage")!;
  const art = root.querySelector<HTMLElement>(".planet-art")!,
    copy = root.querySelector<HTMLElement>(".planet-copy")!;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const { sin, cos, sqrt, min, max } = Math,
    clamp = (x: number) => min(1, max(0, x)),
    ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  let t = 0,
    last = 0,
    stop = true,
    visible = false,
    frame = 0;
  // Approved Planetfall preset. The stage travels 5.95 screens after entry.
  const blur = 16,
    distortion = 0.95;
  root.style.setProperty("--travel", "695dvh");
  const [base, fx] = art.querySelectorAll("canvas"),
    g = base.getContext("2d")!,
    f = fx.getContext("2d")!;
  base.width = base.height = 420;
  g.scale(0.525, 0.525);
  const grain = f.createImageData(800, 800);
  for (let i = 0; i < grain.data.length; i += 4) {
    const n = 128 + (Math.random() - 0.5) * 185;
    grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = n;
    grain.data[i + 3] = 255;
  }
  // Warp a continuous colour field across a curved surface.
  const size = 256,
    liquid = document.createElement("canvas");
  liquid.width = liquid.height = size;
  const ctx = liquid.getContext("2d")!,
    img = ctx.createImageData(size, size);
  const depth = Float32Array.from({ length: size * size }, (_, i) =>
    sqrt(
      max(
        0,
        1 -
          (((i % size) - 128) / 128) ** 2 -
          ((Math.floor(i / size) - 128) / 128) ** 2,
      ),
    ),
  );
  function flow() {
    const T = t * 1.35,
      amp = distortion,
      warm = -0.24,
      p = img.data;
    for (let row = 0, k = 0; row < size; row++) {
      const y = row / 128 - 1,
        drift = 0.15 * sin(T + y * 3.2) + 0.075 * sin(y * 6 - T * 0.8);
      for (let col = 0; col < size; col++, k++) {
        const x = col / 128 - 1,
          z = depth[k];
        const u =
          x +
          amp *
            (drift +
              0.12 * sin(T * 0.73 + z * 5 + y * 2) +
              0.05 * sin(z * 11 + T * 0.7));
        const v =
          y +
          amp *
            (0.17 * cos(3 * u - T * 0.9) + 0.09 * sin(z * 5 + u * 2 + T * 0.6));
        const curl = u + 0.09 * sin(4 * v + T * 0.5) + 0.055 * sin(9 * z - T);
        const peach = clamp(1 - 1.35 * ((curl + 0.61) ** 2 + (v - 0.31) ** 2));
        const sky = clamp(1 - 1.78 * ((u - 0.46) ** 2 + (v - 0.04) ** 2));
        const rose = clamp(1 - 2 * ((curl - 0.78) ** 2 + (v + 0.63) ** 2));
        const fold =
          sin(curl * 6 + v * 2 + z * 3 + T * 0.4) * 14 +
          sin(z * 13 + v * 4 - T) * 7;
        const edge = clamp(1 - z * 3) * 28;
        p[k * 4] =
          110 + peach * 171 + sky * 57 + rose * 149 + fold + warm + edge;
        p[k * 4 + 1] =
          71 + peach * 100 + sky * 144 + rose * 42 + fold + edge + warm * 0.45;
        p[k * 4 + 2] =
          193 - peach * 13 + sky * 77 + rose * 57 + fold + edge - warm * 0.42;
        p[k * 4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    g.drawImage(liquid, 0, 0, 800, 800);
  }
  let target = 0,
    position = 0,
    velocity = 0,
    stamp = 0;
  const headings = art.querySelectorAll<HTMLElement>(".chapterName");
  function place() {
    headings.forEach((el, i) => {
      const d =
        Math.min(2, Math.abs(position - i)) *
        Number(el.style.getPropertyValue("--focus") || 0);
      el.style.setProperty("--scale", String(1 - 0.33 * d + 0.035 * d * d));
      el.style.opacity = String(
        (1 - 0.53 * d + 0.084 * d * d) *
          Number(el.style.getPropertyValue("--appear") || 1),
      );
    });
  }
  function glide(now: number) {
    const dt = min(0.05, (now - stamp) / 1000);
    stamp = now;
    if (stop || Math.abs(target - position) + Math.abs(velocity) < 0.0001)
      return;
    const gap = position - target,
      rate = 17,
      b = velocity + rate * gap,
      f = Math.exp(-rate * dt);
    position = target + (gap + b * dt) * f;
    velocity = (velocity - b * dt * rate) * f;
    place();
  }

  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.onloadeddata = () => water();
  f.putImageData(grain, 0, 0);
  fx.style.mixBlendMode = "overlay";
  fx.style.opacity = "0.48";
  base.style.filter = "drop-shadow(0 0 15px #8663ef33)";
  function water() {
    if (video.readyState < 2) return;
    const power = distortion;
    ctx.drawImage(video, 0, 0, size, size);
    const src = ctx.getImageData(0, 0, size, size).data,
      p = img.data;
    for (let y = 0, k = 0; y < size; y++)
      for (let x = 0; x < size; x++, k++) {
        const d = depth[k];
        const dx =
          sin(y * 0.055 + t * 2 + sin(x * 0.038 + t)) * 9 +
          sin(d * 16 + t * 2) * 3;
        const dy = cos(x * 0.043 - t * 2 + sin(y * 0.04)) * 7;
        const a =
          (min(255, max(0, Math.round(y + dy * power * d))) * 256 +
            min(255, max(0, Math.round(x + dx * power * d)))) *
          4;
        const gleam = dx * power * d;
        for (let c = 0; c < 3; c++) p[k * 4 + c] = src[a + c] + gleam;
        p[k * 4 + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    g.drawImage(liquid, 0, 0, 800, 800);
  }

  const ring = art.querySelector<SVGSVGElement>("svg")!;
  const length = 5.95;
  let current = 0,
    goal = 0,
    anim = 0,
    previousTime = 0;
  function render(progress: number) {
    const pin = root.classList.contains("pinned-planet");
    const intro = pin && !stop;
    const entry = ease(
      (innerHeight * 0.93 - title.getBoundingClientRect().top) /
        (innerHeight * 0.45),
    );
    const fade = stop
      ? +(progress < 0.48)
      : entry * (1 - ease((progress - 0.03) / 0.42));
    title.style.opacity = String(fade);
    title.style.filter =
      fade === 1 ? "none" : "blur(" + (1 - fade) * blur + "px)";
    const rise = intro ? ease((progress - 0.45) / 0.76) : 1;
    // Hold the globe and each chapter over a stretch of native scroll travel.
    const move = intro ? ease((progress - 2.06) / 0.94) : 1;
    const show = intro ? ease((progress - 1.2) / 0.44) : 1;
    const alpha = !pin ? 1 : stop ? +(progress >= 0.48) : rise;
    stage.style.opacity = String(alpha);
    stage.style.visibility = alpha ? "visible" : "hidden";
    const w = stage.clientWidth,
      h = stage.clientHeight,
      unit = art.offsetWidth;
    // The globe fills 84% of its square. At entry its centre sits 20% of a diameter above the fold.
    const diameter = min(0.98 * w, 0.91 * h);
    const end = unit * 0.84;
    const scale = (diameter * (1 - move) + end * move) / (0.84 * unit);
    const x = (w / 2) * (1 - move) + end * 0.1 * move;
    const y = h - diameter * 0.2 * rise;
    if (pin) {
      const mobile = getComputedStyle(art).position === "relative";
      const finalY = mobile ? art.offsetTop + unit / 2 : h / 2;
      const finalX = mobile ? art.offsetLeft + unit / 2 : 0;
      art.style.transform =
        "translate(" +
        (x - finalX - (mobile ? 0 : unit / 2)) +
        "px," +
        ((y - finalY) * (1 - move) - (mobile ? 0 : unit / 2)) +
        "px) scale(" +
        scale +
        ")";
    } else art.style.removeProperty("transform");
    ring.style.transform = "rotate(" + -90 * (1 - move) + "deg)";
    ring.style.opacity = String(show);
    headings.forEach((el, n) => {
      const angle = (n - 1) * 0.53 - ((1 - move) * Math.PI) / 2;
      const gap = 0.515 - 0.045 * move;
      el.style.setProperty("--focus", String(move));
      el.style.left = 50 + 100 * gap * cos(angle) + "%";
      el.style.top = 50 + 100 * gap * sin(angle) + "%";
      el.style.transform =
        "translate(" +
        -50 * (1 - move) +
        "%,-50%) scale(calc(var(--scale) * " +
        (1 - (1 - move) * 0.15) +
        "))";
      el.style.setProperty(
        "--appear",
        String(intro ? ease((progress - 1.21 - 0.08 * n) / 0.28) : 1),
      );
    });
    const p = progress - 2.4;
    const chapter = min(3, max(1, Math.round(p)));
    [...copy.children].forEach((element, n) => {
      const el = element as HTMLElement;
      const d = p - n - 1,
        enter = ease((d + 0.52) / 0.3),
        exit = n === 2 ? 0 : ease((d - 0.24) / 0.3);
      const amount = !pin
        ? 1
        : stop
          ? +(chapter === n + 1 && progress > 2.94)
          : enter * (1 - exit);
      if (el.inert !== amount < 0.5) el.inert = amount < 0.5;
      el.style.opacity = String(amount);
      el.style.pointerEvents = amount > 0.5 ? "" : "none";
      el.style.transform =
        stop || !pin
          ? "none"
          : "translateY(" + ((1 - enter) * 36 - exit * 22) + "%)";
      el.style.filter =
        amount === 1 ? "none" : "blur(" + (1 - amount) * blur * 0.6 + "px)";
    });
    target = stop
      ? chapter - 1
      : ease((p - 1.24) / 0.54) + ease((p - 2.24) / 0.54);
    if (stop || p < 1) {
      position = target;
      velocity = 0;
    }
    place();
    play();
  }
  function settle(now: number) {
    const dt = min(45, now - previousTime);
    previousTime = now;
    const delta = goal - current;
    current += delta * (1 - Math.exp(-dt / 72));
    if (Math.abs(goal - current) < 0.001) current = goal;
    render(current);
    anim = current === goal ? 0 : requestAnimationFrame(settle);
  }
  function sync(immediate = false) {
    goal = root.classList.contains("pinned-planet")
      ? length *
        clamp(
          -root.getBoundingClientRect().top /
            max(1, root.offsetHeight - stage.offsetHeight),
        )
      : 0;
    if (immediate || stop || !goal || !visible) {
      cancelAnimationFrame(anim);
      anim = 0;
      current = goal;
      render(goal);
    } else if (!anim) {
      previousTime = performance.now();
      anim = requestAnimationFrame(settle);
    }
  }
  function tick(now: number) {
    glide(now);
    if (now - last > 32) {
      t += min(70, now - last) * 0.00056;
      water();
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function play() {
    if (!visible || !+stage.style.opacity || document.hidden || stop) {
      cancelAnimationFrame(frame);
      frame = 0;
      video.pause();
      return;
    }
    if (!frame) {
      video.play().catch(() => {});
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    root.classList.toggle(
      "pinned-planet",
      !reduced.matches && innerHeight >= 520,
    );
    if (root.classList.contains("pinned-planet")) {
      const styles = getComputedStyle(stage);
      const stacked = getComputedStyle(art).position === "relative";
      const space =
        stage.clientHeight -
        parseFloat(styles.paddingTop) -
        parseFloat(styles.paddingBottom);
      const room =
        space - copy.offsetHeight - (stacked ? parseFloat(styles.rowGap) : 0);
      // Keep the original globe size whenever possible. Never squeeze the text to fit.
      if (room < (stacked ? 160 : 0)) root.classList.remove("pinned-planet");
      else if (stacked)
        stage.style.setProperty("--art-room", String(Math.floor(room) + "px"));
    }
    sync(true);
  }
  const intersection = new IntersectionObserver(
    ([entry]) => {
      if (signal.aborted) return;
      visible = entry.isIntersecting;
      if (visible && !video.src) {
        flow();
        video.src = tideLoop;
      }
      sync();
    },
    { rootMargin: "50% 0px" },
  );
  intersection.observe(root);
  window.addEventListener(
    "scroll",
    () => {
      if (visible) sync();
    },
    { passive: true, signal },
  );
  window.addEventListener("resize", resize, { signal });
  document.fonts.ready.then(() => {
    if (!signal.aborted) resize();
  });
  reduced.addEventListener("change", resize, { signal });
  document.addEventListener("visibilitychange", play, { signal });
  signal.addEventListener("abort", () => {
    intersection.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(anim);
    video.onloadeddata = null;
    video.pause();
    video.removeAttribute("src");
    video.load();
  });
  return (paused: boolean) => {
    stop = paused;
    copy.toggleAttribute("data-paused", paused);
    resize();
  };
}
