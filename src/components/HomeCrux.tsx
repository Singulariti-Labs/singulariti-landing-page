import ExploreLabel from "./ExploreLabel";
import frontLED from "../assets/crux/crux-dark.png";
import graphite from "../assets/crux/crux-lit.png";
import profile from "../assets/crux/crux-profile.png";

const HomeCrux = () => (
  <section id="crux" aria-label="Crux personal AI computer" tabIndex={-1}>
    <div className="crux-stage">
      <div className="crux-intro">
        <canvas id="crux-field" aria-hidden="true" />
        <p>Own Your Intelligence</p>
      </div>
      <div className="crux-art">
        <div className="crux-product">
          <div className="crux-photo">
            <img
              className="crux-led"
              src={frontLED}
              width={960}
              height={600}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <img
              className="crux-graphite"
              src={graphite}
              width={1086}
              height={1448}
              alt="Front view of Crux in graphite with a glowing pink cross"
              loading="lazy"
              decoding="async"
            />
          </div>
          <canvas
            className="crux-model"
            hidden
            role="img"
            aria-label="Drag horizontally or use the arrow keys to rotate Crux."
          />
          <h2 className="crux-name">CRUX</h2>
          <span className="crux-status">Coming Soon</span>
        </div>
      </div>
      <section className="crux-computer" aria-labelledby="crux-computer-title">
        <div className="crux-details">
          <h2 id="crux-computer-title">Personal AI Computer</h2>
          <p>
            Your personal intelligence, on your hardware. Crux runs AI entirely
            on-device. Connect your apps, files, and devices, and take your
            personal AI wherever you go.
          </p>
          <span className="product-explore">
            <ExploreLabel arrow={false}>Coming soon</ExploreLabel>
          </span>
        </div>
        <div className="crux-profile">
          <img
            src={profile}
            width={864}
            height={1152}
            alt="Side view of Crux with a pink light along the seam and base"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>
    </div>
  </section>
);

export default HomeCrux;
