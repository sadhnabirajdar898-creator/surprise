import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import sunsetImage from "../assets/images/customer photo 3.jpeg";
import { MESSAGES } from "../data/messages";

const easeOut = [0.23, 1, 0.32, 1];

/**
 * Cinematic full-screen welcome screen.
 * Animated title, signature, premium Enter button and festive decorations.
 * Calls onEnter when the user clicks Enter.
 */
export default function CinematicWelcome({ onEnter }) {
  return (
    <section className="welcome-screen">
      <div
        className="welcome-bg"
        style={{ backgroundImage: `url(${sunsetImage})` }}
        aria-hidden="true"
      />
      <div className="welcome-overlay" aria-hidden="true" />
      <div className="welcome-glow" aria-hidden="true" />

      <div className="welcome-decor" aria-hidden="true">
        <span className="balloon balloon-burgundy welcome-balloon-1" />
        <span className="balloon balloon-rose welcome-balloon-2" />
        <span className="balloon balloon-gold welcome-balloon-3" />
        <span className="balloon balloon-blush welcome-balloon-4" />
        <span className="balloon balloon-burgundy welcome-balloon-5" />
        <Heart className="welcome-heart welcome-heart-1" fill="currentColor" strokeWidth={0} />
        <Heart className="welcome-heart welcome-heart-2" fill="currentColor" strokeWidth={0} />
        <Heart className="welcome-heart welcome-heart-3" fill="currentColor" strokeWidth={0} />
        <Heart className="welcome-heart welcome-heart-4" fill="currentColor" strokeWidth={0} />
        <Sparkles className="welcome-sparkle welcome-sparkle-1" />
        <Sparkles className="welcome-sparkle welcome-sparkle-2" />
        <Sparkles className="welcome-sparkle welcome-sparkle-3" />
      </div>

      <div className="welcome-content">
        <motion.div
          className="welcome-badge"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <Sparkles size={14} aria-hidden="true" />
          <span>{MESSAGES.welcome.subheading}</span>
          <Sparkles size={14} aria-hidden="true" />
        </motion.div>

        <motion.div
          className="welcome-portrait"
          initial={{ opacity: 0, scale: 0.82, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: easeOut }}
        >
          <span className="welcome-portrait-ring" aria-hidden="true" />
          <img
            src={sunsetImage}
            alt="Two friends sharing a laugh by the lake at sunset"
            loading="eager"
            decoding="async"
          />
        </motion.div>

        <motion.h1
          className="welcome-title"
          aria-label={MESSAGES.welcome.heading}
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: easeOut }}
        >
          <span className="welcome-title-top">{MESSAGES.welcome.headingTop}</span>
          <span className="welcome-title-name">{MESSAGES.welcome.headingName}</span>
        </motion.h1>

        <motion.div
          className="welcome-signature"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
        >
          {MESSAGES.signature}
        </motion.div>

        <motion.button
          type="button"
          className="welcome-enter-btn btn-premium"
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.55, ease: easeOut }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          onClick={onEnter}
          aria-label="Enter the birthday experience"
        >
          {MESSAGES.welcome.enterButton}
          <span className="btn-arrow" aria-hidden="true">›</span>
        </motion.button>
      </div>

      <div className="welcome-hint">
        <span className="hint-dot" aria-hidden="true" />
        <span>Tap Enter to begin</span>
      </div>
    </section>
  );
}
