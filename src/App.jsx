import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import CinematicWelcome from "./components/CinematicWelcome";
import HeroSection from "./components/HeroSection";
import PhotoSlideshow from "./components/PhotoSlideshow";
import MemoriesGallery from "./components/MemoriesGallery";
import SpecialMessage from "./components/SpecialMessage";
import MusicPlayer from "./components/MusicPlayer";
import BirthdaySurprise from "./components/BirthdaySurprise";
import FinalSection from "./components/FinalSection";
import FloatingParticles from "./components/FloatingParticles";
import { MusicPlaybackProvider } from "./music/MusicPlayback";
import { preloadSpotifyIframeApi } from "./music/useSpotifyEmbed";
import "./index.css";

const SECTIONS = [
  { id: "hero", label: "Highlights" },
  { id: "slideshow", label: "Slideshow" },
  { id: "gallery", label: "Gallery" },
  { id: "message", label: "Message" },
  { id: "music", label: "Music" },
  { id: "surprise", label: "Surprise" },
  { id: "final", label: "Finale" },
];

/**
 * Mounted inside each view (home / finale) so scroll-reveal always attaches
 * after the view has actually entered the DOM (AnimatePresence mounts it
 * only after the previous view finishes exiting).
 */
function ViewEffects({ pendingSection = null, onScrolled, onActiveSection }) {
  // Scroll reveal
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll(".reveal:not(.revealed)"));
    if (!elements.length) return undefined;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      elements.forEach((el) => el.classList.add("revealed"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -5% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Keep the active nav link in sync with the section currently in view
  useEffect(() => {
    if (!onActiveSection || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const sectionIds = SECTIONS.filter((s) => s.id !== "final").map((s) => s.id);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) onActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [onActiveSection]);

  // Scroll to a requested section once this view is mounted
  useEffect(() => {
    if (!pendingSection) return undefined;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(pendingSection);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      onScrolled?.();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [pendingSection, onScrolled]);

  return null;
}

function SiteNav({ menuOpen, onToggleMenu, onNavClick, activeSection }) {
  return (
    <nav className="nav-glass" aria-label="Primary">
      <div className="nav-inner">
        <a href="#hero" className="nav-logo" onClick={(e) => onNavClick(e, "hero")}>
          Rafik<span className="gold"> Bhai</span>
        </a>

        <button
          type="button"
          className="nav-mobile-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={onToggleMenu}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div id="primary-nav" className={`nav-links${menuOpen ? " open" : ""}`}>
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`nav-link${activeSection === s.id ? " active" : ""}`}
              onClick={(e) => onNavClick(e, s.id)}
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  const [view, setView] = useState("welcome");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [pendingSection, setPendingSection] = useState(null);
  const [autoStartMusic, setAutoStartMusic] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;

  // Warm up the Spotify iFrame API while the welcome screen is visible so
  // playback can begin promptly when the user clicks Enter.
  useEffect(() => {
    preloadSpotifyIframeApi().catch(() => {});
  }, []);

  const handleScrolled = useCallback(() => setPendingSection(null), []);
  const handleActiveSection = useCallback((id) => {
    if (viewRef.current === "home") setActiveSection(id);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const enterExperience = () => {
    setMenuOpen(false);
    setActiveSection("hero");
    setPendingSection(null);
    setAutoStartMusic(true);
    setView("home");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const goToFinale = () => {
    setMenuOpen(false);
    setActiveSection("final");
    setPendingSection(null);
    setView("final");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const returnHome = (target = "hero") => {
    setMenuOpen(false);
    setActiveSection(target);
    setPendingSection(target);
    setView("home");
  };

  const handleHomeNav = (event, id) => {
    event.preventDefault();
    setMenuOpen(false);
    setActiveSection(id);
    if (id === "final") {
      goToFinale();
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFinalNav = (event, id) => {
    event.preventDefault();
    setMenuOpen(false);
    if (id === "final") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    returnHome(id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        {/* Floating decorative hearts & sparkles */}
        <FloatingParticles />

        <AnimatePresence mode="wait" initial={false}>
          {view === "welcome" && (
            <motion.section
              key="welcome"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.45 } }}
              transition={{ duration: 0.5 }}
              className="welcome-wrapper"
            >
              <CinematicWelcome onEnter={enterExperience} />
            </motion.section>
          )}

          {view === "home" && (
            <motion.section
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              transition={{ duration: 0.6 }}
              className="home-wrapper"
            >
              <MusicPlaybackProvider>
                <ViewEffects
                  pendingSection={pendingSection}
                  onScrolled={handleScrolled}
                  onActiveSection={handleActiveSection}
                />

                <SiteNav
                  menuOpen={menuOpen}
                  onToggleMenu={() => setMenuOpen((open) => !open)}
                  onNavClick={handleHomeNav}
                  activeSection={activeSection}
                />

                <HeroSection onOpenFinale={goToFinale} />
                <PhotoSlideshow />
                <MemoriesGallery />
                <SpecialMessage />
                <MusicPlayer autoStart={autoStartMusic} />
                <BirthdaySurprise />
              </MusicPlaybackProvider>
            </motion.section>
          )}

          {view === "final" && (
            <motion.section
              key="final"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.35 } }}
              transition={{ duration: 0.6 }}
              className="final-wrapper"
            >
              <ViewEffects pendingSection={pendingSection} onScrolled={handleScrolled} />

              <SiteNav
                menuOpen={menuOpen}
                onToggleMenu={() => setMenuOpen((open) => !open)}
                onNavClick={handleFinalNav}
                activeSection={activeSection}
              />

              <FinalSection />

              <div
                className="back-to-home"
                onClick={() => returnHome("hero")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    returnHome("hero");
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label="Return to celebration"
              >
                <ArrowRight size={18} strokeWidth={2} /> Back to Celebration
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
