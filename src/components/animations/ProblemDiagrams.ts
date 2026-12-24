export function createDiagrams(root: HTMLElement, signal: AbortSignal) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const replayDelay = 1500;
  const accent = "var(--accent)";
  const wash = "color-mix(in srgb, var(--accent) 27%, var(--paper))";

  function pulse(el: Element, peak: Keyframe, delay = 0, duration = 540) {
    el.animate([{}, { ...peak, offset: 0.4 }, {}], {
      delay,
      duration,
      easing: "ease-in-out",
    });
  }

  function trace(scope: HTMLElement, button?: HTMLElement) {
    const lines = scope.querySelector<HTMLElement>(".blocked")!;
    const ends = scope.querySelectorAll(".beyond button");
    pulse(scope.querySelector<HTMLElement>(".node")!, {
      backgroundColor: wash,
    });
    lines.querySelectorAll(".cut").forEach((cut, i) => {
      if (button && !button.matches(".node") && button !== ends[i]) return;
      const dot = document.createElement("i");
      dot.className = "signal";
      dot.style.opacity = "0";
      lines.append(dot);
      const top = i ? "100%" : "0%";
      const travel = dot.animate(
        [
          { left: "calc(-1 * var(--stem))", top: "50%", opacity: 0 },
          { left: 0, top: "50%", opacity: 1, offset: 0.2 },
          { left: 0, top, opacity: 1, offset: 0.56 },
          { left: "calc(50% - .55em)", top, opacity: 0 },
        ],
        { duration: 680, easing: "ease-in-out" },
      );
      travel.onfinish = travel.oncancel = () => dot.remove();
      pulse(cut, { scale: 1.4 }, 440);
    });
  }

  function cycle(loop: HTMLElement) {
    loop.querySelectorAll(":scope > span:not(.return, .return-tip)").forEach((step, i) => {
      pulse(step, { color: accent, translate: "0 -2px" }, i * 350);
    });
    loop.querySelectorAll("i").forEach((arrow, i) => {
      pulse(arrow, { backgroundColor: accent }, 180 + i * 350, 400);
    });
    pulse(
      loop.querySelector<HTMLElement>(".return span")!,
      { scale: 1.09, color: "var(--ink)" },
      1050,
    );
  }

  function disconnect(stack: Element, delay: number) {
    pulse(stack.children[0], { backgroundColor: wash }, delay);
    pulse(
      stack.children[1],
      { borderColor: accent, color: accent },
      delay + 160,
    );
    pulse(
      stack.querySelector<HTMLElement>(".cut")!,
      { scale: 1.4 },
      delay + 340,
    );
  }

  function setupCapacity(bar: HTMLElement) {
    const input = bar.querySelector<HTMLInputElement>("input")!;
    let intro: Animation | undefined;
    const update = () => {
      intro?.cancel();
      const load = input.valueAsNumber / 100;
      bar.style.setProperty("--load", String(load));
      input.setAttribute(
        "aria-valuetext",
        load < 0.33
          ? "Low tool load, more free space"
          : load > 0.66
            ? "High tool load, less free space"
            : "Moderate tool load",
      );
    };
    update();
    let adjusted = false;
    input.addEventListener(
      "input",
      () => {
        adjusted = true;
        update();
      },
      { signal },
    );
    input.addEventListener("pointerdown", () => intro?.cancel(), { signal });
    return () => {
      if (adjusted) return;
      intro = bar.firstElementChild!.animate([{ width: "var(--tools)" }, {}], {
        duration: 950,
        easing: "cubic-bezier(.2,.65,.3,1)",
      });
    };
  }

  root.querySelectorAll<HTMLElement>(".diagram").forEach((diagram) => {
    const article = diagram.closest("article")!;
    const bar = diagram.querySelector<HTMLElement>(".capacity");
    const fill = bar && setupCapacity(bar);
    const sequence = diagram.querySelector<HTMLElement>(
      ".scope, .loop, .devices",
    )!;
    let visible = false,
      active = false,
      timer: number | undefined;
    function stopSequence() {
      clearTimeout(timer);
      sequence
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.cancel());
    }
    async function play(button?: HTMLElement) {
      if (!active) return;
      stopSequence();
      if (bar) {
        cycle(sequence);
      } else if (sequence.matches(".scope")) {
        trace(sequence, button);
      } else if (button) {
        disconnect(button, 0);
      } else {
        sequence
          .querySelectorAll(".stack")
          .forEach((stack, i) => disconnect(stack, i * 180));
      }
      // Start the pause after the final pulse, including staggered device animations.
      try {
        await Promise.all(
          sequence.getAnimations({ subtree: true }).map((a) => a.finished),
        );
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return; // Replaced by a manual replay or stopped.
        throw error;
      }
      if (active) timer = window.setTimeout(play, replayDelay);
    }
    // Pinned chapters overlap, so intersection alone can't tell which one is readable.
    function sync() {
      const enabled =
        !signal.aborted &&
        visible &&
        !document.hidden &&
        !reduced.matches &&
        !article.inert &&
        !article.hidden &&
        !article.parentElement!.hasAttribute("data-paused");
      if (active === enabled) return;
      active = enabled;
      if (active) {
        if (fill) fill();
        play();
      } else {
        stopSequence();
        bar
          ?.getAnimations({ subtree: true })
          .forEach((animation) => animation.cancel());
      }
    }
    const intersection = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5;
        sync();
      },
      { threshold: 0.5 },
    );
    intersection.observe(diagram);
    const observer = new MutationObserver(sync);
    signal.addEventListener("abort", () => {
      active = false;
      stopSequence();
      bar
        ?.getAnimations({ subtree: true })
        .forEach((animation) => animation.cancel());
      observer.disconnect();
      intersection.disconnect();
    });
    observer.observe(article, { attributeFilter: ["inert", "hidden"] });
    observer.observe(article.parentElement!, {
      attributeFilter: ["data-paused"],
    });
    reduced.addEventListener("change", sync, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    diagram.querySelectorAll("button").forEach((button) => {
      button.addEventListener(
        "pointerenter",
        (e) => {
          if (e.pointerType === "mouse") play(button);
        },
        { signal },
      );
      button.addEventListener("click", () => play(button), { signal });
    });
  });
}
