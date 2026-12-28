import { Suspense, lazy, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from './components/navbar';
import Footer from './components/footer';

const HomePage = lazy(() => import('./pages/home'));
const JoinWaitlist = lazy(() => import('./pages/join'));
const RoadMap = lazy(() => import('./pages/road-map'));
const About = lazy(() => import('./pages/about'));
const GetYourAuraPage = lazy(() => import('./pages/get_your_aura'));
const NotifyMePage = lazy(() => import('./pages/notify_me'));

const darkMode = window.matchMedia("(prefers-color-scheme: dark)");

function subscribeToTheme(onChange: () => void) {
  darkMode.addEventListener("change", onChange);
  return () => darkMode.removeEventListener("change", onChange);
}

const RouteFallback = ({ home }: { home: boolean }) => (
  <div
    className={home ? "min-h-dvh" : "min-h-[50dvh] w-full"}
    aria-label="Loading page"
    role="status"
  />
);

function App() {
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const isHome = location.pathname === "/";
  const systemLight = useSyncExternalStore(subscribeToTheme, () => !darkMode.matches);
  const [lightOverride, setLightOverride] = useState(() => {
    const theme = document.documentElement.dataset.theme;
    return theme ? theme === "light" : null;
  });
  const light = lightOverride ?? systemLight;
  const fullWidth = ["/", "/aura", "/join-waitlist"].includes(location.pathname);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", !light);
    const color = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (color) color.content = getComputedStyle(root).getPropertyValue("--background").trim();
  }, [light]);

  function toggleTheme() {
    const next = light ? "dark" : "light";
    setLightOverride(!light);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("singulariti.theme", next);
    } catch { /* Keep the choice in memory when storage is unavailable. */ }
  }

  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  // Crux and the footer stay black in the light theme.
  useLayoutEffect(() => {
    if (!light) return;
    const header = headerRef.current;
    if (!header) return;
    const updateContrast = () => {
      // The home route loads lazily, so its artwork may appear after the header.
      const panel = document.querySelector(".crux-art, #footer");
      header.toggleAttribute(
        "data-dark-panel",
        !!panel && !panel.hasAttribute("hidden") && panel.getBoundingClientRect().top <= header.offsetHeight / 2,
      );
    };
    let frame = 0;
    let measure = 0;
    function queueContrast() {
      // Measure after the scroll reveal has positioned the Crux panel.
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure = requestAnimationFrame(updateContrast);
      });
    }
    updateContrast();
    window.addEventListener("scroll", queueContrast, { passive: true });
    window.addEventListener("resize", queueContrast);
    return () => {
      window.removeEventListener("scroll", queueContrast);
      window.removeEventListener("resize", queueContrast);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measure);
      header.removeAttribute("data-dark-panel");
    };
  }, [light, location.pathname]);

  return (
    <div className={`flex flex-col min-h-screen bg-background text-foreground${isHome ? " home-shell" : ""}`}>
      <header ref={headerRef} className="nav-glass fixed top-0 z-50 w-full">
        <div className="content-container">
          <Navbar light={light} toggleTheme={toggleTheme} />
        </div>
      </header>

      <main className={`flex-grow ${fullWidth ? "w-full" : "content-container"} ${isHome ? "" : "pt-[var(--nav-height)]"}`}>
        <Suspense fallback={<RouteFallback home={isHome} />}>
          <Routes>
            <Route path="/" element={<HomePage light={light} />} />
            <Route path="/join-waitlist" element={<JoinWaitlist />} />
            <Route path="/singulariti-road-map" element={<RoadMap />} />
            <Route path="/about" element={<About />} />
            <Route path="/aura" element={<GetYourAuraPage />} />
            <Route path="/get-your-aura" element={<Navigate to="/aura" replace />} />
            <Route path="/notify-me" element={<NotifyMePage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}

export default App;
