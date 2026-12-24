import vertex from "./digits.vertex.glsl?raw";
import fragment from "./digits.fragment.glsl?raw";
import { createDigitPointer, type Cursor } from "./NumberField";
export function createDigits(canvas: HTMLCanvasElement) {
  const params = {
    light: false,
    layout: "left",
    gutter: 0.045,
    centerRadius: 0.205,
    scale: 1.14,
    shift: 0,
    vertical: 0,
    angle: 19,
    speed: 0.94,
    spacing: 0.68,
    density: 0.56,
    digits: 1.15,
    bend: 1.26,
    strength: 0.96,
    amount: 1.35,
    hue: -12,
    tint: 1.36,
    grain: 1.28,
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches,
    visible = true,
    lost = false,
    disposed = false;
  let clock = 0,
    frame = 0,
    last = 0,
    quality = 1,
    slowFrames = 0;
  const controller = new AbortController();
  const events = { signal: controller.signal };
  const pointer = createDigitPointer(canvas, controller.signal);
  let gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  let ctx: CanvasRenderingContext2D,
    field: Uniforms,
    screen: Uniforms,
    buffer: WebGLFramebuffer | null,
    lightMap: WebGLTexture | null,
    noiseMap: WebGLTexture | null,
    glyphMap: WebGLTexture | null,
    fw = 0,
    fh = 0;
  let seed = 73538;
  const bytes = Uint8Array.from({ length: 65536 }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed >>> 24;
  });

  // Lightweight fallback for browsers without WebGL 2.
  function fallback(
    w: number,
    h: number,
    ox: number,
    oy: number,
    r: number,
    angle: number,
    pitch: number,
    safeX: number,
    safeY: number,
    cursor: Cursor | null,
  ) {
    const { light, amount, strength, tint, hue, density, digits } = params;
    const bg = light ? "#f5f5f5" : "#010104";
    const color = (a: number, l: number) =>
      "hsl(" + (a + hue) + " " + Math.min(100, 75 * tint) + "% " + l + "%)";
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const sky = ctx.createLinearGradient(0, 0, 0, oy + 0.22 * r);
    sky.addColorStop(0, color(237, light ? 92 : 61));
    sky.addColorStop(0.44, color(320, light ? 92 : 75));
    sky.addColorStop(0.67, color(11, light ? 83 : 69));
    sky.addColorStop(1, bg);
    ctx.globalAlpha = Math.min(0.95, amount);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, oy + 0.22 * r);
    ctx.translate(ox, oy);
    ctx.rotate(-angle);
    ctx.scale(r, r);
    ctx.globalAlpha = 1;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, 0.804, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = light ? "#443352" : "#f0dfff";
    ctx.globalAlpha = Math.min(1, 0.77 * strength);
    ctx.lineWidth = Math.max(0.008, 1 / r);
    ctx.beginPath();
    ctx.arc(0, 0, 0.59, 0.18, Math.PI - 0.18);
    ctx.moveTo(-0.59, 0);
    ctx.arc(0, 0, 0.59, Math.PI, Math.PI * 2);
    ctx.stroke();
    const palette = ctx.createLinearGradient(-1, -0.68, 0.82, 1);
    palette.addColorStop(0, color(6, light ? 34 : 84));
    palette.addColorStop(0.52, color(314, light ? 49 : 88));
    palette.addColorStop(1, color(245, light ? 32 : 76));
    ctx.strokeStyle = palette;
    for (let i = 0; i < 190; i++) {
      const u = i / 190;
      const a = 0.74 + 0.56 * u + 0.013 * Math.sin(u * 21 + clock);
      ctx.globalAlpha = Math.min(
        1,
        strength * (0.046 + (0.17 * bytes[i]) / 255) * (1 - u) ** 2,
      );
      ctx.lineWidth = 0.005 + u * 0.051 + bytes[i + 70] * 0.000026;
      ctx.beginPath();
      ctx.arc(0, 0, a, 0.21, Math.PI - 0.21);
      ctx.moveTo(-3, 0.037 - u * 0.22);
      ctx.bezierCurveTo(-0.51, 0.14 - u * 0.22, -1.39, -a, 0, -a);
      ctx.bezierCurveTo(1.39, -a, 0.51, 0.14 - u * 0.22, 3, 0.037 - u * 0.22);
      ctx.moveTo(-3, 0.071 - u * 0.2);
      ctx.quadraticCurveTo(0, 0.123 - u * 0.099, 3, 0.071 - u * 0.2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.font = "500 " + pitch * 0.94 + 'px "Geist Mono",Consolas,monospace';
    ctx.textAlign = "center";
    ctx.fillStyle = light ? "#302145" : "white";
    const dx = pitch * 0.745;
    const opacityAt = (y: number, d: number) =>
      d < 0.76
        ? 0
        : (Math.max(0, 1 - y / oy) * amount * 0.55 +
            Math.exp(-(((d - 0.89) / 0.14) ** 2)) * 0.47) *
          digits;
    const visibility = (a: number) =>
      Math.min(1, Math.max(0, (a - 0.035) / 0.16));
    if (cursor) {
      const d = Math.hypot(cursor.x - ox, cursor.y - oy) / r;
      cursor.power *= visibility(opacityAt(cursor.y, d));
    }
    for (let i = 0; i < w; i += dx)
      for (let j = 0; j < h; j += pitch) {
        const index =
          (Math.round(i / dx) + Math.round(j / pitch) * 253) & 65535;
        if (bytes[index] > 255 * density) continue;
        const d = Math.hypot(i - ox, j - oy) / r;
        const opacity = opacityAt(j, d);
        if (opacity < 0.035) continue;
        let x = i,
          y = j,
          lift = 0;
        if (
          cursor &&
          Math.abs(i - cursor.x) < cursor.radius &&
          Math.abs(j - cursor.y) < cursor.radius
        ) {
          const dx = i - cursor.x,
            dy = j - cursor.y,
            dist = Math.hypot(dx, dy) / cursor.radius;
          const t = Math.max(0, 1 - dist);
          lift = cursor.power * t * t * (3 - 2 * t) * visibility(opacity);
          x -= dx * 0.31 * lift;
          y -= dy * 0.31 * lift;
        }
        ctx.globalAlpha = Math.min(
          1,
          opacity *
            (0.63 + 0.27 * Math.sin(17 * index + clock)) *
            (1 + 1.65 * lift),
        );
        ctx.fillText(
          String(
            bytes[(index + Math.floor(clock * 0.67 + index * 0.07)) & 65535] %
              10,
          ),
          x,
          y,
        );
      }
    ctx.restore();
    if (safeX || safeY) {
      const fade = ctx.createLinearGradient(
        safeX < 0 ? w : 0,
        0,
        safeX > 0 ? w : 0,
        safeY ? h : 0,
      );
      fade.addColorStop(0, bg);
      fade.addColorStop(0.67, bg + "00");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, h);
    }
  }
  const names = [
    "t",
    "tilt",
    "radius",
    "size",
    "origin",
    "light",
    "pitch",
    "strength",
    "pixel",
    "fieldStep",
    "lightMap",
    "atlas",
    "amount",
    "hue",
    "tint",
    "bend",
    "density",
    "grainSize",
    "digits",
    "margin",
    "safe",
    "cursor",
  ] as const;
  type Uniforms = { program: WebGLProgram } & Record<
    (typeof names)[number],
    WebGLUniformLocation | null
  >;
  function link(gl: WebGL2RenderingContext, source: string) {
    const program = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, source],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(
        "Singulariti shader unavailable",
        gl.getProgramInfoLog(program),
      );
      gl.deleteProgram(program);
      return null;
    }
    const uniforms = { program } as Uniforms;
    for (const name of names)
      uniforms[name] = gl.getUniformLocation(program, name);
    return uniforms;
  }

  function release() {
    if (!gl || gl.isContextLost()) return;
    if (field) gl.deleteProgram(field.program);
    if (screen) gl.deleteProgram(screen.program);
    if (noiseMap) gl.deleteTexture(noiseMap);
    if (lightMap) gl.deleteTexture(lightMap);
    if (glyphMap) gl.deleteTexture(glyphMap);
    if (buffer) gl.deleteFramebuffer(buffer);
  }
  function switchToCanvas() {
    release();
    const replacement = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(replacement);
    canvas = replacement;
    gl = null;
    ctx = canvas.getContext("2d")!;
  }
  let monoReady = false;
  // Keep the built-in strokes for unstyled embeds and the first frame.
  function glyphAtlas() {
    const sheet = document.createElement("canvas");
    sheet.width = 400;
    sheet.height = 56;
    const pen = sheet.getContext("2d")!;
    if (monoReady) {
      pen.font = '500 46px "Geist Mono"';
      pen.fillStyle = "white";
      pen.textAlign = "center";
      const metrics = pen.measureText("0");
      const baseline =
        28 +
        (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) /
          2;
      for (let i = 0; i < 10; i++)
        pen.fillText(String(i), 20 + i * 40, baseline);
      return sheet;
    }
    pen.lineWidth = 3.45;
    pen.lineCap = "round";
    pen.lineJoin = "round";
    pen.strokeStyle = "white";
    const strokes = [
      "M10 20Q10 12 18 12H22Q30 12 30 20V36Q30 44 22 44H18Q10 44 10 36ZM11 38L29 18",
      "M12 19L20 12H21V44M12 44H30",
      "M10 20Q10 12 19 12H21Q30 12 30 20C30 25 28 27 23 31L10 42V44H30",
      "M10 12H30L19 26H22Q30 26 30 34V36Q30 44 22 44H17Q10 44 10 37",
      "M26 44V12H24L9 33V35H31",
      "M30 12H11V26Q15 24 21 24Q30 24 30 33V35Q30 44 21 44H18Q10 44 10 37",
      "M29 16Q27 12 21 12Q10 12 10 25V35Q10 44 19 44H21Q30 44 30 35V33Q30 25 21 25H19Q10 25 10 33",
      "M10 12H30V14L15 44",
      "M20 27C6 27 7 12 19 12H21C33 12 34 27 20 27C6 27 6 44 19 44H21C34 44 34 27 20 27",
      "M11 40Q13 44 19 44Q30 44 30 31V21Q30 12 21 12H19Q10 12 10 21V23Q10 31 19 31H21Q30 31 30 23",
    ];
    for (const d of strokes) {
      pen.stroke(new Path2D(d));
      pen.translate(40, 0);
    }
    return sheet;
  }
  function initialize() {
    fw = fh = 0;
    if (!gl) {
      ctx = canvas.getContext("2d")!;
      return;
    }
    const emission = link(
      gl,
      fragment.replace(
        "precision highp float;",
        "#define FIELD\nprecision highp float;",
      ),
    );
    const composite = link(gl, fragment);
    if (!emission || !composite) return switchToCanvas();
    field = emission;
    screen = composite;
    noiseMap = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noiseMap);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      256,
      256,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      bytes,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    glyphMap = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, glyphMap);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      glyphAtlas(),
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    buffer = gl.createFramebuffer();
    lightMap = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, lightMap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // Resolve emission at a lower resolution than the optical detail and dot edges.
  function draw(): void {
    if (disposed || lost) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio =
      Math.min(devicePixelRatio, 2.25, Math.sqrt(2750000 / (w * h))) * quality;
    const width = Math.max(1, Math.round(w * ratio)),
      height = Math.max(1, Math.round(h * ratio));
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }
    const align =
      params.layout === "left" ? 1 : params.layout === "right" ? -1 : 0;
    const portrait = w < h * 0.98;
    const side = portrait ? 0 : align;
    const top = portrait && align ? 1 : 0;
    const heightLimit =
      align === 0
        ? (params.centerRadius ?? 0.296)
        : side
          ? 0.276
          : params.gutter
            ? 0.225
            : 0.296;
    const radius =
      Math.min(h * heightLimit, w * (portrait ? 0.321 : side ? 0.196 : 0.262)) *
      params.scale *
      ratio;
    const angle = ((params.angle ?? (params.light ? 19 : 27)) * Math.PI) / 180;
    const basis = Math.min(1.29, Math.max(0.77, Math.min(w / 1370, h / 840)));
    const pitch = ratio * params.spacing * basis * 16.6;
    const ox =
      width *
      (0.5 +
        side * (0.205 + (params.gutter || 0)) +
        params.shift * Math.min(1, w / h));
    const oy =
      height * (0.5 - (params.gutter ? 0.185 : 0.17) * top - params.vertical);
    const cursor = pointer(canvas, !paused && visible && !document.hidden);
    if (cursor) {
      cursor.x *= ratio;
      cursor.y *= ratio;
      cursor.radius *= ratio;
    }
    if (!gl)
      return fallback(
        width,
        height,
        ox,
        height - oy,
        radius,
        angle,
        pitch,
        side,
        top,
        cursor,
      );
    const step = Math.max(1, Math.sqrt((width * height) / 1190000));
    const tw = Math.ceil(width / step),
      th = Math.ceil(height / step);
    for (const u of [field, screen]) {
      gl.useProgram(u.program);
      gl.uniform2f(u.size, width, height);
      gl.uniform2f(u.origin, ox, oy);
      gl.uniform1f(u.t, clock);
      gl.uniform1f(u.radius, radius);
      gl.uniform1f(u.tilt, angle);
      if (u === field) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
        if (tw !== fw || th !== fh) {
          // Loading the font can leave the glyph atlas active on texture unit 2.
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, lightMap);
          fw = tw;
          fh = th;
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RG8,
            fw,
            fh,
            0,
            gl.RG,
            gl.UNSIGNED_BYTE,
            null,
          );
          gl.framebufferTexture2D(
            gl.FRAMEBUFFER,
            gl.COLOR_ATTACHMENT0,
            gl.TEXTURE_2D,
            lightMap,
            0,
          );
          if (
            gl.checkFramebufferStatus(gl.FRAMEBUFFER) !==
            gl.FRAMEBUFFER_COMPLETE
          ) {
            switchToCanvas();
            observe();
            return draw();
          }
        }
        gl.uniform2f(u.fieldStep, width / fw, height / fh);
        gl.viewport(0, 0, fw, fh);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, width, height);
        gl.uniform1i(u.lightMap, 1);
        gl.uniform1i(u.atlas, 2);
        gl.uniform1f(u.amount, params.amount);
        gl.uniform1f(u.hue, (params.hue * Math.PI) / 180);
        gl.uniform1f(u.tint, params.tint);
        gl.uniform1f(u.bend, params.bend);
        gl.uniform1f(u.grainSize, params.grain);
        gl.uniform1f(u.density, params.density);
        gl.uniform1f(u.digits, params.digits);
        gl.uniform1f(u.margin, align ? 1 : 0);
        gl.uniform2f(u.safe, side, -top);
        if (cursor)
          gl.uniform4f(
            u.cursor,
            cursor.x,
            height - cursor.y,
            cursor.radius,
            cursor.power,
          );
        else gl.uniform4f(u.cursor, 0, 0, 1, 0);
        gl.uniform1f(u.pixel, ratio);
        gl.uniform1f(u.pitch, pitch);
        gl.uniform1f(u.strength, params.strength);
        gl.uniform1i(u.light, Number(params.light));
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  function loop(now: number) {
    if (now - last >= (gl ? 1000 / 30 : 1000 / 18) - 1) {
      if (last) {
        const delta = now - last;
        clock += Math.min(delta, 100) * 0.00041 * params.speed;
        // Avoid repeated resize oscillations on slower devices.
        slowFrames = delta > 59 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (gl && slowFrames >= 24 && quality > 0.75) {
          quality = Math.max(0.75, quality - 0.125);
          slowFrames = 0;
        }
      }
      last = now;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    if (paused || !visible || document.hidden) pointer(canvas, false);
    if (!disposed && !paused && !document.hidden && visible && !lost)
      frame = requestAnimationFrame(loop);
  }
  function play(on: boolean) {
    paused = !on;
    schedule();
    if (paused && visible) draw();
  }
  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    controller.abort();
    resize.disconnect();
    intersection?.disconnect();
    release();
  }
  const resize = new ResizeObserver(draw);
  const intersection =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver((entries) => {
          visible = entries[entries.length - 1].isIntersecting;
          schedule();
        });
  function observe() {
    resize.disconnect();
    intersection?.disconnect();
    resize.observe(canvas);
    intersection?.observe(canvas);
  }
  initialize();
  observe();
  document.fonts
    ?.load('500 46px "Geist Mono"', "0123456789")
    .then((faces) => {
      if (disposed || !faces.length) return;
      monoReady = true;
      if (lost) return;
      if (gl && glyphMap) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, glyphMap);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          glyphAtlas(),
        );
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      draw();
    })
    .catch(() => {});
  document.addEventListener("visibilitychange", schedule, events);

  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      lost = true;
      schedule();
    },
    events,
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
      initialize();
      observe();
      draw();
      schedule();
    },
    events,
  );
  draw();
  schedule();
  return {
    params,
    draw,
    play,
    destroy,
    get canvas() {
      return canvas;
    },
    get paused() {
      return paused;
    },
  };
}
