import HeroSection from "../components/hero";
import HomeVision from "../components/HomeVision";
import HomeProblem from "../components/HomeProblem";
import HomeAura from "../components/HomeAura";
import HomeCrux from "../components/HomeCrux";
import { useHomeMotion } from "../components/animations/HomeMotion";
import "./home.css";
import "../components/animations/PlanetAnimation.css";
import "../components/animations/ProductReveal.css";

const HomePage = ({ light }: { light: boolean }) => {
  const root = useHomeMotion(light);
  return (
    <div
      className="singulariti-home"
      data-theme={light ? "light" : "dark"}
      ref={root}
    >
      <HeroSection />
      <div className="continuum">
        <HomeVision />
        <HomeProblem />
        <HomeAura />
        <HomeCrux />
      </div>
    </div>
  );
};
export default HomePage;
