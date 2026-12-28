import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Gift, Cake, Star } from "lucide-react";
import { MESSAGES } from "../data/messages";

const CONFETTI_COLORS = [
  "#d4af37",
  "#c08080",
  "#f4c2c2",
  "#5c0a1e",
  "#e8cf8a",
];

/**
 * Small dependency-free confetti burst using animated DOM particles.
 */
function Confetti() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const burst = () => {
      const particleCount = 40;
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2 - 20;

      for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement("div");
        const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        const size = 6 + Math.random() * 8;
        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = 14 + Math.random() * 22;
        const tx = Math.cos(angle) * velocity * 6;
        const ty = Math.sin(angle) * velocity * 6;

        particle.style.position = "absolute";
        particle.style.left = `${centerX}px`;
        particle.style.top = `${centerY}px`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = color;
        particle.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
        particle.style.pointerEvents = "none";
        particle.style.zIndex = "100";
        particle.style.opacity = "0.9";

        container.appendChild(particle);

        particle.animate(
          [
            {
              transform: "translate(0, 0) rotate(0deg) scale(1)",
              opacity: 0.9,
            },
            {
              transform: `translate(${tx}px, ${ty}px) rotate(${720}deg) scale(0)`,
              opacity: 0,
            },
          ],
          {
            duration: 700 + Math.random() * 600,
            easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          }
        );

        setTimeout(() => particle.remove(), 1400);
      }
    };

    burst();
    // Second smaller burst
    setTimeout(burst, 350);
  }, []);

  return createPortal(
    <div className="confetti-container" ref={containerRef} aria-hidden="true" />,
    document.body
  );
}

/**
 * Animated gift box that reveals a birthday cake with candle and confetti.
 */
export default function BirthdaySurprise() {
  const [isOpened, setIsOpened] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleOpen = () => {
    setIsOpened(true);
    setShowConfetti(true);
  };

  return (
    <section className="surprise-section reveal" id="surprise">
      <div className="container">
        <div className="section-header">
          <span className="section-label">{MESSAGES.surprise.label}</span>
          <h2 className="section-title">{MESSAGES.surprise.title}</h2>
        </div>

        <div className="surprise-stage">
          {!isOpened ? (
            <motion.div
              className="gift-box"
              whileHover={{ scale: 1.03, filter: "brightness(1.05)" }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpen}
              role="button"
              tabIndex={0}
              aria-label={MESSAGES.surprise.giftButton}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpen();
                }
              }}
            >
              <div className="gift-wrap" />
              <div className="gift-lid" />
              <div className="gift-ribbon" />
              <div className="gift-ribbon-cross" />
              <div className="gift-bow" />
              <div className="gift-button" />
              <div className="gift-hint">
                <Gift size={20} strokeWidth={2} />
                <span>{MESSAGES.surprise.giftButton}</span>
              </div>
            </motion.div>
          ) : (
            <>
              <motion.div
                className="gift-box gift-opened"
                initial={{ scale: 1 }}
                animate={{ scale: 0.95 }}
                transition={{ duration: 0.3 }}
              />
              <div className="cake-wrap">
                <div className="cake">
                  <div className="cake-base" />
                  <div className="cake-frosting" />
                  <div className="cake-frosting-line" />
                  <div className="cake-top" />
                  <div className="candle-wrap">
                    <div className="candle" />
                    <motion.div
                      className="candle-flame"
                      animate={{
                        y: [0, -4, 0],
                        scaleX: [1, 0.85, 1],
                        opacity: [0.9, 1, 0.85],
                      }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    <div className="candle-glow" />
                  </div>
                </div>
                <div className="cake-message">
                  <Star size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  <span>{MESSAGES.surprise.cakeHeading}</span>
                  <Cake size={20} aria-hidden="true" />
                </div>
              </div>
              {showConfetti && <Confetti />}
            </>
          )}
        </div>

        <div className="surprise-note">{MESSAGES.surprise.confetti}</div>
      </div>
    </section>
  );
}
