import { useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import logo from "../assets/singulariti-logo.png";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/aura", label: "Aura" },
];

type NavbarProps = {
  light: boolean;
  toggleTheme: () => void;
};

const Navbar = ({ light, toggleTheme }: NavbarProps) => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const themeLabel = light ? "Switch to dark mode" : "Switch to light mode";

  function followLink(to: string) {
    setIsMenuOpen(false);
    if (pathname === to) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
    }
  }

  const navigation = links.map(({ to, label }) => (
    <NavLink key={to} to={to} end onClick={() => followLink(to)} className="nav-link">
      {label}
    </NavLink>
  ));
  const getAura = (
    <Link to="/aura" onClick={() => followLink("/aura")} className="nav-cta">
      Get Your Aura
    </Link>
  );

  return (
    <nav
      aria-label="Main"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          setIsMenuOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <div className="grid h-[var(--nav-height)] grid-cols-[1fr_auto_1fr] items-center">
        <Link
          to="/"
          onClick={() => followLink("/")}
          aria-label="Singulariti home"
          className="flex h-full items-center justify-self-start"
        >
          {isHome ? (
            <span className="home-brand">
              <span className="mark" aria-hidden="true" />Singulariti
            </span>
          ) : (
            <img
              src={logo}
              alt="Singulariti Logo"
              className="h-[var(--nav-height)] w-auto object-contain"
            />
          )}
        </Link>

        <div className="hidden items-center gap-8 md:flex">{navigation}</div>

        <div className="col-start-3 flex items-center justify-self-end md:gap-3">
          {isHome && (
            <button
              type="button"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={toggleTheme}
              className="nav-icon"
            >
              {light ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          )}
          <div className="hidden md:block">{getAura}</div>
          <button
            ref={menuToggle}
            type="button"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(open => !open)}
            className="nav-icon md:hidden"
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            className="nav-glass-menu absolute inset-x-0 top-full flex flex-col gap-1 px-[6%] pb-5 md:hidden"
          >
            {navigation}
            {getAura}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
