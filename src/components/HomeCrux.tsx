import horizon from "../assets/crux-black.png";
import ExploreLabel from "./ExploreLabel";
const HomeCrux = () => (
  <section id="crux" aria-labelledby="crux-name" tabIndex={-1}>
    <div className="crux-stage">
      <div className="crux-intro">
        <canvas id="crux-field" aria-hidden="true"></canvas>
        <p>Own Your Intelligence</p>
      </div>
      <div className="crux-art">
        <img src={horizon} alt="" decoding="async" width="1671" height="941" />
        <p className="crux-status">Coming Soon</p>
        <h2 id="crux-name">CRUX</h2>
        <div className="crux-details">
          <h3>Personal AI Computer</h3>
          <p>
            Your personal intelligence, on your hardware. Crux runs AI entirely
            on-device. Connect your apps, files, and devices, and take your
            personal AI wherever you go.
          </p>
          <button
            type="button"
            className="product-explore"
            aria-haspopup="dialog"
            aria-controls="crux-overview"
            onClick={() =>
              document
                .querySelector<HTMLDialogElement>("#crux-overview")
                ?.showModal()
            }
          >
            <ExploreLabel />
          </button>
        </div>
      </div>
    </div>
    <dialog id="crux-overview" aria-labelledby="crux-overview-title">
      <form method="dialog">
        <button aria-label="Close Crux overview">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </form>
      <h3 id="crux-overview-title">How Crux connects</h3>
      <p>
        AI models run on Crux. Your apps, files, and devices connect directly to
        it.
      </p>
      <div className="crux-map" aria-hidden="true">
        <strong>CRUX</strong>
        <svg
          className="crux-branches"
          viewBox="0 0 300 60"
          preserveAspectRatio="none"
        >
          <path d="M150 0V60M50 60V40Q50 30 60 30H240Q250 30 250 40V60" />
        </svg>
        <span>
          <svg viewBox="0 0 24 24">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          Apps
        </span>
        <span>
          <svg viewBox="0 0 24 24">
            <path d="M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />
          </svg>
          Files
        </span>
        <span>
          <svg viewBox="0 0 24 24">
            <path d="M12 16H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1M9 16v4m-4 0h7" />
            <rect x="15" y="9" width="7" height="12" rx="1.5" />
          </svg>
          Devices
        </span>
      </div>
    </dialog>
  </section>
);
export default HomeCrux;
