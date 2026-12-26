import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getAuraSystem } from "../lib/aura";
import windowsLogo from "../assets/windows_logo.png";
import appleLogo from "../assets/apple_logo.png";
import AuraFeatureStage from "../components/AuraFeatureStage";
import AuraExploreSection from "../components/AuraExploreSection";
import AuraFeatureCards from "../components/AuraFeatureCards";
import AuraAppsSection from "../components/AuraAppsSection";
import AuraVoicePricingSection from "../components/AuraVoicePricingSection";
import "./get_your_aura.css";

const GetYourAuraPage: React.FC = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const logoScale = useTransform(scrollYProgress, [0, 0.8], [1, 1.22]);
  const logoOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const openDownloadFormForCurrentDevice = () => {
    navigate("/notify-me", { state: { system: getAuraSystem() } });
  };

  return (
    <div className="aura-page min-h-screen overflow-x-clip">
      <section
        ref={heroRef}
        className="relative isolate grid min-h-[max(640px,calc(100svh-56px))] place-items-center overflow-hidden bg-transparent px-[max(6vw,20px)] pt-[clamp(48px,8vh,80px)] pb-[clamp(96px,13vh,128px)] max-[319px]:px-[16px] md:min-h-[max(576px,calc(100svh-56px))] md:pt-[clamp(64px,9vh,112px)] md:pb-[clamp(112px,15vh,176px)] [@media(max-height:620px)_and_(min-width:768px)]:min-h-[560px] [@media(max-height:620px)_and_(min-width:768px)]:pt-[48px] [@media(max-height:620px)_and_(min-width:768px)]:pb-[96px]"
        aria-labelledby="aura-title"
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center"
          style={reduceMotion ? undefined : { scale: logoScale, opacity: logoOpacity }}
        >
          <div className="aura-hero-logo" />
        </motion.div>

      <div className="relative z-[2] flex w-full max-w-[1120px] flex-col items-center text-center">
        <h1
          id="aura-title"
          className="m-0 mb-[clamp(20px,3vh,36px)] font-['Home_DM_Sans',sans-serif] font-[450] leading-[0.99] tracking-[-0.069em] text-foreground"
          style={{ fontSize: "clamp(80px, min(9vw + 56px, 23svh), 240px)" }}
        >
          Aura
        </h1>

        <div className="aura-description max-w-[512px] text-foreground md:max-w-[896px]">
          <p className="m-0">Personal AI That Wraps Entire Operating System With Agentic Layer</p>
          <p className="mt-[4px] mb-0">AI That works anywhere with any application on your devices</p>
        </div>

        <div className="mt-[clamp(44px,8vh,80px)] flex w-full max-w-[320px] flex-col flex-wrap justify-center gap-x-[16px] gap-y-[12px] md:w-auto md:max-w-none md:flex-row [@media(max-height:620px)_and_(min-width:768px)]:mt-[40px]" aria-label="Aura downloads">
          <button
            type="button"
            onClick={() => navigate("/notify-me", { state: { system: "windows" } })}
            className="group inline-flex min-h-[44px] w-full min-w-[200px] touch-manipulation cursor-pointer items-center justify-center gap-[10px] rounded-[6px] border border-foreground bg-foreground px-[16px] py-[11px] aura-action text-background transition-[background-color,color,box-shadow] duration-200 hover:bg-background hover:text-foreground hover:shadow-[0_8px_24px_rgb(20_20_19_/_12%)] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-foreground motion-reduce:transition-none max-[319px]:min-w-0 md:w-auto"
          >
            <img src={windowsLogo} alt="" aria-hidden="true" className="size-[16px] invert transition-[filter] duration-200 group-hover:invert-0 dark:invert-0 dark:group-hover:invert motion-reduce:transition-none" />
            <span>Download for Windows</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/notify-me", { state: { system: "macos" } })}
            className="group inline-flex min-h-[44px] w-full min-w-[200px] touch-manipulation cursor-pointer items-center justify-center gap-[10px] rounded-[6px] border border-foreground bg-foreground px-[16px] py-[11px] aura-action text-background transition-[background-color,color,box-shadow] duration-200 hover:bg-background hover:text-foreground hover:shadow-[0_8px_24px_rgb(20_20_19_/_12%)] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-foreground motion-reduce:transition-none max-[319px]:min-w-0 md:w-auto"
          >
            <img src={appleLogo} alt="" aria-hidden="true" className="size-[16px] invert transition-[filter] duration-200 group-hover:invert-0 dark:invert-0 dark:group-hover:invert motion-reduce:transition-none" />
            <span>Join the Mac waitlist</span>
          </button>
        </div>
      </div>
      </section>

      <AuraFeatureStage />
      <AuraExploreSection />
      <AuraFeatureCards />
      <AuraAppsSection />
      <AuraVoicePricingSection
        onFreePlanClick={openDownloadFormForCurrentDevice}
      />
    </div>
  );
};

export default GetYourAuraPage;
