import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Gift, Cake, Star } from "lucide-react";
import { MESSAGES } from "../data/messages";
import { useMusicPlayback } from "../music/useMusicPlayback";
import { useSpotifyEmbed } from "../music/useSpotifyEmbed";

const CONFETTI_COLORS = [
  "#d4af37",
  "#c08080",
  "#f4c2c2",
  "#5c0a1e",
  "#e8cf8a",
];

const SPOTIFY_TRACK_URL = MESSAGES.music.spotifyUrl;
const SPOTIFY_TRACK_ID =
  SPOTIFY_TRACK_URL.split("/track/")[1]?.split(/[?/]/)[0] || "";
const SPOTIFY_TRACK_URI = `spotify:track:${SPOTIFY_TRACK_ID}`;
// Fallback embed used only when the Spotify iFrame API cannot load. It has no
// `t` parameter, so short anonymous previews start from the beginning.
const SPOTIFY_EMBED_URL = `https://open.spotify.com/embed/track/${SPOTIFY_TRACK_ID}`;
const SOURCE_ID = "surprise";

/**
 * Official Spotify player revealed with the surprise. Playback starts at 05:20
 * (or at 00:00 for Spotify's short anonymous preview) as soon as the player is
 * ready and continues to the end of the song.
 */
function SurprisePlayer() {
  const { registerSource, handlePlaybackUpdate, play } = useMusicPlayback();
  const unregisterRef = useRef(null);
  const autoPlayRef = useRef(true);

  const handleReady = useCallback(
    (controller) => {
      unregisterRef.current?.();
      unregisterRef.current = registerSource(SOURCE_ID, controller);

      if (autoPlayRef.current) {
        autoPlayRef.current = false;
        play(SOURCE_ID);
      }
    },
    [play, registerSource]
  );

  const handleSourceUpdate = useCallback(
    (data) => handlePlaybackUpdate(SOURCE_ID, data),
    [handlePlaybackUpdate]
  );

  const handleSourceError = useCallback(
    () => handlePlaybackUpdate(SOURCE_ID, { isPaused: true }),
    [handlePlaybackUpdate]
  );

  const { containerRef, status } = useSpotifyEmbed({
    uri: SPOTIFY_TRACK_URI,
    width: "100%",
    height: 352,
    onReady: handleReady,
    onPlaybackUpdate: handleSourceUpdate,
    onError: handleSourceError,
  });

  useEffect(
    () => () => {
      unregisterRef.current?.();
      unregisterRef.current = null;
    },
    []
  );

  return (
    <div className="surprise-player-frame">
      {status === "failed" ? (
        <iframe
          className="surprise-spotify-embed"
          src={SPOTIFY_EMBED_URL}
          width="100%"
          height="352"
          style={{ border: 0 }}
          allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          title="Spotify track player — Dosti Yaari"
          aria-label="Spotify player for the full song Dosti Yaari"
        />
      ) : (
        <div ref={containerRef} className="surprise-spotify-embed" />
      )}
    </div>
  );
}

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
  const playerRef = useRef(null);

  const handleOpen = () => {
    setIsOpened(true);
    setShowConfetti(true);
  };

  // Bring the Spotify player into view once the surprise opens so it is
  // visible right away on both mobile and desktop, keeping it clear of the
  // fixed navigation bar and the floating mini player.
  useEffect(() => {
    if (!isOpened) return undefined;

    const timer = window.setTimeout(() => {
      const player = playerRef.current;
      if (!player) return;

      const rect = player.getBoundingClientRect();
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      const safeTop = 88;
      const safeBottom = viewportHeight - 96;

      let delta = 0;
      if (rect.bottom > safeBottom) {
        delta = rect.bottom - safeBottom;
      } else if (rect.top < safeTop) {
        delta = rect.top - safeTop;
      }

      if (delta !== 0) {
        const prefersReducedMotion =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({
          top: delta,
          behavior: "auto",
        });
      }
    }, 480);

    return () => window.clearTimeout(timer);
  }, [isOpened]);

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
              <motion.div
                ref={playerRef}
                className="surprise-player"
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
              >
                <SurprisePlayer />
              </motion.div>
              {showConfetti && <Confetti />}
            </>
          )}
        </div>

        <div className="surprise-note">{MESSAGES.surprise.confetti}</div>
      </div>
    </section>
  );
}
