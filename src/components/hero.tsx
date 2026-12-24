const HeroSection = () => (
  <section
    id="home"
    tabIndex={-1}
    className="hero"
    aria-labelledby="headline"
    data-enter=""
  >
    <div id="stage">
      <canvas id="space" aria-hidden="true"></canvas>
      <div id="sample">
        <h1
          id="headline"
          aria-label="AI Research &amp; Products To Bring Safe, Personal &amp; General Intelligence For Everyone"
        >
          <span>AI Research &amp; Products</span>
          <span>To Bring Safe, Personal &amp;</span>
          <span>General Intelligence For Everyone</span>
        </h1>
        <p id="support">
          <strong>
            <span>Old Technology is built for humans</span>
            <span>We are building for the era of AI</span>
          </strong>
        </p>
      </div>
    </div>
  </section>
);
export default HeroSection;
