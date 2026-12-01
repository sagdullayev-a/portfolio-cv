import { useEffect, useRef, useState, lazy, Suspense, memo } from "react";
import { motion, useInView, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useMobileLayout from "@/hooks/useMobileLayout";
import { ArrowUpRight } from "lucide-react";
import { usePerformanceTier } from "@/context/PerformanceContext";

interface FrontendDeveloperSectionProps {
  onBandCardToggle?: (isOpen: boolean) => void;
}

const BandCard = lazy(() => import("./BandCard"));

const FrontendDeveloperSection = memo(function FrontendDeveloperSection({
  onBandCardToggle,
}: FrontendDeveloperSectionProps) {
  const { t } = useTranslation();
  const mobile = useMobileLayout();
  const tier = usePerformanceTier();
  const lightCard = mobile || tier === "low";
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });

  const [showCard, setShowCard] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [goAbout, setGoAbout] = useState(false);

  const navigate = useNavigate();

  const handleToggleCard = () => {
    const next = !showCard;
    setShowCard(next);
  };

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    onBandCardToggle?.(showCard && !lightCard);
    return () => onBandCardToggle?.(false);
  }, [showCard, lightCard, onBandCardToggle]);

  // page exit → navigate after animation
  useEffect(() => {
    if (goAbout) {
      const t = setTimeout(() => {
        navigate("/about");
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [goAbout, navigate]);

  return (
    <motion.section
      ref={ref}
      id="frontend"
      initial={{
        x: 0,
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
      }}
      animate={
        goAbout
          ? {
              x: "-40vw",
              scale: 0.92,
              opacity: 0,
              filter: "blur(8px)",
            }
          : {
              x: 0,
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
            }
      }
      transition={{
        duration: 1.8,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`relative w-full overflow-hidden flex flex-col md:flex-row items-center px-4 sm:px-8 md:px-16 lg:px-24 py-16 md:py-24 select-none ${tier === "low" ? "light-profile-section" : ""}`}
    >
      <div className="frontend-content relative z-40 w-full max-w-6xl mx-auto pointer-events-none">
        {/* TEXT */}
        <div className="relative max-w-2xl pointer-events-none">
        <motion.div className="flex items-center mb-6">
          <motion.span
            animate={mobile ? { width: "auto" } : {
              width: ["0ch", "32ch", "32ch", "0ch"],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              times: [0, 0.3, 0.8, 1],
            }}
            className="inline-block overflow-hidden whitespace-nowrap text-[11px] tracking-[0.3em] uppercase text-[var(--lg-accent-start)] font-mono"
          >
            {t("frontendSection.available")}
          </motion.span>

          <motion.span
            animate={mobile ? { opacity: 0 } : { opacity: [1, 0, 1] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
            }}
            className="text-[var(--lg-accent-start)] font-mono ml-[2px]"
          >
            |
          </motion.span>
        </motion.div>

        <div>
          <motion.h1
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={
              inView
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.85, y: 50 }
            }
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="font-extrabold leading-[1.05] tracking-tight text-[var(--lg-text-primary)] text-[clamp(40px,9vw,120px)]"
          >
            {t("frontendSection.title1")}
          </motion.h1>

          <motion.h1
            initial={{ opacity: 0, x: -80, rotate: -4 }}
            animate={
              inView
                ? { opacity: 1, x: 0, rotate: 0 }
                : { opacity: 0, x: -80, rotate: -4 }
            }
            transition={{
              duration: 1,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="font-extrabold leading-[1.05] tracking-tight text-[var(--lg-text-secondary)] text-[clamp(40px,9vw,120px)] mb-6"
          >
            {t("frontendSection.title2")}
          </motion.h1>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={
            inView
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 30 }
          }
          transition={{ duration: 1, delay: 0.6 }}
          className="text-sm sm:text-base lg:text-xl leading-relaxed max-w-md font-[Poppins] font-medium tracking-wide text-[var(--lg-text-secondary)]"
        >
          {t("frontendSection.description")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={
            inView
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 20 }
          }
          transition={{ duration: 1, delay: 0.8 }}
          className="frontend-technologies mt-6 flex flex-wrap gap-4 relative z-40"
        >
          {["Next.js", "React.js", "TypeScript", "Tailwind CSS"].map(
            (tech) => (
              <div
                key={tech}
                className="glass-card relative group px-5 py-2.5 !rounded-2xl text-sm font-medium text-[var(--lg-text-primary)] overflow-hidden"
              >
                {/* animated border fill */}
                <span className="absolute inset-0 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 bg-gradient-to-r from-[var(--lg-accent-start)]/10 via-[var(--lg-accent-end)]/5 to-transparent" />
                {/* text */}
                <span className="relative z-10">{tech}</span>
              </div>
            )
          )}
        </motion.div>

        <div className="frontend-actions mt-8 flex flex-col [@media(min-width:540px)]:flex-row items-start md:items-center gap-4 relative z-40">
          {/* Show Card Button */}
          <motion.button
            initial={mobile ? false : { opacity: 0, y: 30 }}
            animate={mobile || inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: mobile ? 0.16 : 0.8, delay: mobile ? 0 : 0.9 }}
            onClick={handleToggleCard}
            aria-expanded={showCard}
            aria-controls={lightCard ? "mobile-profile-card" : undefined}
            className="btn-glossy-outline relative z-20 pointer-events-auto"
          >
            {showCard ? t("frontendSection.hideCard") : t(mobile ? "frontendSection.aboutBtn" : "frontendSection.showCard")}
          </motion.button>

          {/* About Button */}
          <motion.button
            initial={{ opacity: 0, x: 80 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1.1, delay: 1.4 }}
            onClick={() => lightCard ? navigate("/about") : setGoAbout(true)}
            className="desktop-about-action btn-glossy relative z-20 pointer-events-auto"
          >
            {t("frontendSection.aboutBtn")}
          </motion.button>
        </div>
      </div>
    </div>

      {/* 3D ID CARD */}
      <AnimatePresence initial={false}>
        {showCard && lightCard && (
          <motion.div
            key="mobile-profile"
            id="mobile-profile-card"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.4, 0, 0.2, 1] }}
            className="mobile-profile-reveal"
          >
            <motion.article
              initial={{ y: reducedMotion ? 0 : 14 }}
              animate={{ y: 0 }}
              exit={{ y: reducedMotion ? 0 : 8 }}
              transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.4, 0, 0.2, 1] }}
              className="mobile-profile-card"
              aria-label="Azizxon Sagdullayev"
            >
              <div className="mobile-profile-heading">HAN <span>FRONTEND DEVELOPER</span></div>
              <img src="/assets/azizxon.webp" alt="Azizxon Sagdullayev" width="176" height="176" />
              <h2>Azizxon Sagdullayev</h2>
              <p>{t("hero.badge")}</p>
              <div className="mobile-profile-skills">React · TypeScript · Next.js</div>
              <button type="button" className="btn-glossy" onClick={() => navigate("/about")}>
                {t("frontendSection.aboutBtn")} <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </motion.article>
          </motion.div>
        )}
        {showCard && mounted && !lightCard && (
          <motion.div
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="band-card-slot relative w-full h-[360px] mt-6 md:mt-0 md:h-auto md:absolute md:inset-0 z-30 pointer-events-none"
          >
            <Suspense fallback={null}>
              <BandCard />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
});

export default FrontendDeveloperSection;
