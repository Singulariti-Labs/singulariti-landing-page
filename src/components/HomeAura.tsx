import { Link } from "react-router-dom";
import ExploreLabel from "./ExploreLabel";
const HomeAura = () => (
  <section id="aura" aria-labelledby="aura-name" tabIndex={-1}>
    <div className="aura-stage">
      <canvas id="aura-field" aria-hidden="true"></canvas>
      <div className="aura-lead">
        <p>
          So we’re rethinking <br />
          how we interact with AI.
        </p>
        <p>With Aura.</p>
      </div>
      <div className="aura-product">
        <div className="aura-copy">
          <h2 id="aura-name">Aura</h2>
          <p>
            Aura is a proactive, voice-first personal assistant that sits in
            your notch. It works anywhere, in any app on your device.
          </p>
          <Link className="aura-explore product-explore" to="/aura">
            <ExploreLabel />
          </Link>
        </div>
        <div className="aura-mark" aria-hidden="true"></div>
      </div>
    </div>
  </section>
);
export default HomeAura;
