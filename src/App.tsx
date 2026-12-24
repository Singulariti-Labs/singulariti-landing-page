import { Suspense, lazy, useLayoutEffect, useState, useSyncExternalStore } from 'react';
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
    className={home ? "min-h-dvh" : "min-h-[50dvh] w-full bg-[#F0EEE6]"}
    aria-label="Loading page"
    role="status"
  />
);

function App() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const systemLight = useSyncExternalStore(subscribeToTheme, () => !darkMode.matches);
  const [lightOverride, setLightOverride] = useState<boolean | null>(null);
  const light = lightOverride ?? systemLight;
  const background = isHome ? (light ? "bg-[#f5f5f5]" : "bg-black") : "bg-[#F0EEE6]";
  const hideNavbar = location.pathname === "/notify-me";

  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <div className={`flex flex-col min-h-screen ${background}`}>
      {!hideNavbar && (
        <header
          className={`nav-glass ${isHome ? "fixed" : "sticky"} top-0 z-50 w-full`}
          data-theme={isHome && !light ? "dark" : "light"}
        >
          <div className="content-container">
            <Navbar light={light} toggleTheme={() => setLightOverride(!light)} />
          </div>
        </header>
      )}

      <main className={['/', '/aura'].includes(location.pathname) ? 'w-full flex-grow' : 'content-container flex-grow'}>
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
