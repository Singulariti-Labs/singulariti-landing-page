const HomeProblem = () => (
  <section id="problem" aria-labelledby="problem-title">
    <h2 id="problem-title">
      <span>
        The model is ready.
        <br />
        The world around it isn’t.
      </span>
    </h2>
    <div className="planet-stage">
      <div className="planet-art" aria-hidden="true">
        <canvas width="800" height="800"></canvas>
        <canvas width="800" height="800"></canvas>
        <svg viewBox="0 0 600 600">
          <defs>
            <linearGradient id="planetFade" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="var(--orbit)" stopOpacity="0" />
              <stop offset=".28" stopColor="var(--orbit)" stopOpacity=".5" />
              <stop offset=".72" stopColor="var(--tail)" stopOpacity=".5" />
              <stop offset="1" stopColor="var(--tail)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="arc" d="M475 101 A265 265 0 0 1 475 499" />
        </svg>
        <span className="chapterName">Context</span>
        <span className="chapterName">Action</span>
        <span className="chapterName">Core</span>
      </div>
      <div className="planet-copy">
        <article aria-label="Context">
          <h3>
            Trapped in a<br /> window
          </h3>
          <div
            className="diagram"
            role="group"
            aria-label="The AI app sees only its own window. Both connections are broken, so it gets no context from other apps or windows."
          >
            <div className="scope">
              <button
                type="button"
                className="node"
                aria-label="AI app — trace both connections"
              >
                AI app
              </button>
              <div className="blocked">
                <i className="cut"></i>
                <span>No context</span>
                <i className="cut"></i>
              </div>
              <div className="beyond">
                <button type="button">Other apps</button>
                <button type="button">Other windows</button>
              </div>
            </div>
          </div>
          <p>
            Today, AI is often confined to a browser tab or an app. It knows
            only what happens in that one window. Other apps, screens and
            devices remain invisible to it.
          </p>
        </article>
        <article aria-label="Action">
          <h3>
            The cost of
            <br /> taking action
          </h3>
          <div
            className="diagram"
            role="group"
            aria-label="Adjust the illustrative MCP tool load to see how free space changes. Replay the computer use loop below."
          >
            <div className="routes">
              <div className="window">
                <div className="window-label">Context window</div>
                <label className="capacity">
                  <span>MCP tool definitions</span>
                  <span>Free Space</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="85"
                    step="1"
                    aria-label="MCP tool load, illustrative"
                    title="Drag to change the space used by MCP tools"
                  />
                </label>
              </div>
              <button
                type="button"
                className="loop"
                aria-label="Replay the screenshot, interpret and click loop"
              >
                <span>Screenshot</span>
                <i></i>
                <span>Interpret</span>
                <i></i>
                <span>Click</span>
                <span className="return">
                  <span>Repeat</span>
                </span>
                <span className="return-tip" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p>
            Without native access to your computer, AI clicks, scrolls and types
            through interfaces built for humans. It’s a slow workaround. MCP
            connects AI directly to apps, but tool definitions can crowd the
            context window and raise the cost of each request.
          </p>
        </article>
        <article aria-label="Core">
          <h3>
            Isolated on
            <br /> each device
          </h3>
          <div
            className="diagram"
            role="group"
            aria-label="On the laptop, phone and tablet, AI runs as an app above the operating system. Each device is disconnected from shared memory."
          >
            <div className="devices">
              <button type="button" className="stack">
                Laptop<span>AI app</span>
                <span>OS</span>
                <i className="cut"></i>
              </button>
              <button type="button" className="stack">
                Phone<span>AI app</span>
                <span>OS</span>
                <i className="cut"></i>
              </button>
              <button type="button" className="stack">
                Tablet<span>AI app</span>
                <span>OS</span>
                <i className="cut"></i>
              </button>
              <div className="missing">
                No shared memory connects all your devices.
              </div>
            </div>
          </div>
          <p>
            On every device you own, AI sits on top of the operating system as
            just another app. No shared core connects them. AI is everywhere,
            yet isolated on each device.
          </p>
        </article>
      </div>
    </div>
  </section>
);
export default HomeProblem;
