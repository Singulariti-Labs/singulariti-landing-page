import { Link, useLocation } from "react-router-dom";
import "./footer.css";

function FooterLink({ to, children }: { to: string; children: string }) {
  const { pathname } = useLocation();
  const [path, fragment] = to.split("#");
  if (path === pathname) {
    return <a href={fragment ? "#" + fragment : "#root"}>{children}</a>;
  }
  return <Link to={to}>{children}</Link>;
}

const Footer = () => (
  <footer id="footer" tabIndex={-1}>
    <div className="footer-panel">
      <div className="footer-top">
        <div className="footer-intro">
          <p>
            AI Research &amp; Products To Make Safe General Intelligence For
            Everyone.
          </p>
          <small>© 2026 Singulariti</small>
        </div>
        <nav aria-labelledby="footer-products">
          <h2 id="footer-products">Products</h2>
          <FooterLink to="/aura">Aura</FooterLink>
          <FooterLink to="/#crux">Crux</FooterLink>
        </nav>
        <nav aria-labelledby="footer-company">
          <h2 id="footer-company">Company</h2>
          <FooterLink to="/about">About</FooterLink>
        </nav>
        <a
          className="footer-up"
          href="#root"
          aria-label="Back to top"
          title="Back to top"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20V4m-7 7 7-7 7 7" />
          </svg>
        </a>
      </div>
      <svg className="footer-word" aria-hidden="true" viewBox="0 0 1000 226">
        <defs>
          <text
            id="footer-type"
            x="-6"
            y="168"
            textLength="993"
            lengthAdjust="spacingAndGlyphs"
          >
            Singulariti.
          </text>
          <linearGradient id="footer-clear" x2="0" y2="1">
            <stop stopOpacity=".08" />
            <stop offset=".44" stopOpacity=".21" />
            <stop offset=".81" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="footer-soft" x2="0" y2="1">
            <stop offset=".36" stopOpacity="0" />
            <stop offset=".74" stopOpacity=".37" />
            <stop offset="1" stopOpacity=".1" />
          </linearGradient>
          <filter id="footer-blur">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>
        <use href="#footer-type" fill="url(#footer-clear)" />
        <use
          href="#footer-type"
          fill="url(#footer-soft)"
          filter="url(#footer-blur)"
        />
      </svg>
    </div>
  </footer>
);
export default Footer;
