import { useLayoutEffect, useRef, useState } from "react";
import { createDigits } from "./DigitsAnimation";
import { createFocus } from "./VisionAnimation";
import { createProblem } from "./PlanetAnimation";
import { createDiagrams } from "./ProblemDiagrams";
import { createAura } from "./AuraReveal";
import { createCrux } from "./CruxReveal";

const scrollKey = "singulariti.home.scroll";
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function useHomeMotion(light: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(() => matchMedia(reducedMotion).matches);
  const update = useRef<(light: boolean, paused: boolean) => void>(null);

  // Keep animation frames and layout measurements out of React's render loop.
  useLayoutEffect(() => {
    const page = root.current!;
    const controller = new AbortController();
    const { signal } = controller;
    const digits = createDigits(
      page.querySelector<HTMLCanvasElement>("#space")!,
    );
    const vision = createFocus(
      page.querySelector<HTMLElement>("#vision")!,
      signal,
    );
    const problem = createProblem(
      page.querySelector<HTMLElement>("#problem")!,
      signal,
    );
    const aura = createAura(page.querySelector<HTMLElement>("#aura")!, signal);
    const crux = createCrux(page.querySelector<HTMLElement>("#crux")!, signal);
    createDiagrams(page, signal);
    matchMedia(reducedMotion).addEventListener(
      "change",
      (event) => setPaused(event.matches),
      { signal },
    );
    update.current = (day, stop) => {
      digits.params.light = day;
      digits.play(!stop);
      digits.draw();
      vision(day, stop);
      problem(stop);
      aura(day, stop);
      crux(day, stop);
    };
    // The lazy route can mount too late for native scroll restoration.
    // Save the offset only when leaving this history entry, never during a scroll.
    const entry = () =>
      [
        location.pathname,
        location.search,
        location.hash,
        history.state?.key,
      ].join("|");
    const savePosition = () => {
      try {
        sessionStorage.setItem(
          scrollKey,
          JSON.stringify({ entry: entry(), top: scrollY }),
        );
      } catch {
        /* Storage may be disabled. Fragment links still work. */
      }
    };
    window.addEventListener("pagehide", savePosition, { signal });
    document.addEventListener(
      "click",
      (event) => {
        const link = (event.target as Element).closest("a");
        if (
          link &&
          link.pathname !== location.pathname &&
          !event.ctrlKey &&
          !event.metaKey
        )
          savePosition();
      },
      { capture: true, signal },
    );
    const initialEntry = entry();
    document.fonts.ready.then(() => {
      if (signal.aborted || entry() !== initialEntry) return;
      try {
        const saved = JSON.parse(sessionStorage.getItem(scrollKey) || "null");
        sessionStorage.removeItem(scrollKey);
        if (saved?.entry === initialEntry && Number.isFinite(saved.top)) {
          window.scrollTo({ top: saved.top, behavior: "instant" });
          return;
        }
      } catch {
        /* Fall through to the section requested by the URL. */
      }
      const hash = location.hash.slice(1);
      if (hash)
        document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
    });
    return () => {
      controller.abort();
      digits.destroy();
      update.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    update.current?.(light, paused);
  }, [light, paused]);

  return root;
}
