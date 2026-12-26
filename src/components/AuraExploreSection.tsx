import React from "react";

const AuraExploreSection: React.FC = () => {
  return (
    <section
      className="flex w-full flex-col items-center bg-transparent px-[20px] pt-[72px] pb-[96px] text-center md:px-[max(20px,6vw)] md:pt-[clamp(80px,10vw,160px)] md:pb-[clamp(96px,12vw,176px)]"
      aria-labelledby="aura-explore-title"
    >
      <h2
        id="aura-explore-title"
        className="m-0 w-full text-balance text-[26px] sm:text-[32px] md:text-[40px] lg:text-[52px]"
      >
        Build, create, and explore your curiosity with Aura.
      </h2>
      <p className="text-muted-foreground mt-[14px] mb-0 w-full max-w-[384px] text-balance aura-description md:mt-[28px] md:max-w-[768px]">
        <span className="inline md:block">Imagine anything that you can do on a computer.</span>
        {" "}
        <span className="inline md:block">Just ask and Aura does it for you</span>
      </p>
    </section>
  );
};

export default AuraExploreSection;
