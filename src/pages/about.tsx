import "./about.css";

const About = () => {
  return (
    <div className="relative isolate pt-16 pb-12 md:pt-12 md:pb-16">
      <div
        aria-hidden="true"
        className="about-watermark pointer-events-none absolute inset-0 -z-10"
      />

      {/* Back button */}
      <button
        onClick={() => window.history.back()}
        className="absolute top-2 -left-3 inline-flex min-h-11 items-center rounded-full px-3 text-sm text-foreground transition-colors hover:bg-foreground/10 md:top-4"
      >
        <svg
          className="mr-2 size-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Back
      </button>

      <h1 className="mb-8 text-center font-['Home_DM_Sans',sans-serif] text-[clamp(50px,6.25vw,80px)] leading-[1.05] font-medium tracking-[-0.055em] md:mb-10">
        Singulariti
      </h1>
      <div className="mx-auto max-w-[680px] space-y-8 font-['Space_Grotesk',sans-serif] text-base leading-[1.4] tracking-[-0.02em] text-pretty md:space-y-[42px] md:text-[17px]">
        <p className="text-[19px] leading-[1.3] font-medium text-balance md:text-[21px]">
          At Singulariti, we are building personal intelligence for everyone.
        </p>

        <p>
          Every great leap in human history began with a new way to connect, both with each
          other and with the machines we create. From switches to commands, from commands
          to clicks, every era of computing introduced a new way to interact with technology.
        </p>

        <p>
          Today, we stand at the dawn of another revolution — Artificial Intelligence.
          Like every great technology before it, AI needs a new kind of interface. Almost
          everything in today’s digital world is designed for humans. Very little is built
          for AI.
        </p>

        <p>
          At Singulariti, we believe the future belongs to Personal Intelligence.
          An intelligence that understands you, grows with you, and can get things done on your
          behalf in the real world.
        </p>

        <p>
          We believe the computer of the future will be a personal AI computer sitting at your
          home, connected to all your apps, devices, wearables, and smart home appliances.
          It will gather context from all your devices and your everyday life, understand your
          habits, and become more capable with every interaction. In time, it will know you
          well enough to act unprompted, in ways you would never have thought to ask for.
        </p>

        <p>
          For AI to be truly personal, it must run locally on hardware you own. You
          shouldn’t have to trust an AI lab with that much access to your life and rent your
          own intelligence back. At Singulariti, we’re bringing hardware and software
          together to build a future where everyone has their own personal intelligence.
        </p>
      </div>
    </div>
  );
};

export default About;
