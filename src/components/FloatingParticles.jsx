import { useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";

const HEART_COLORS = ["#e58a9a", "#f0b3b8", "#e8cf8a", "#c94a63", "#f4c2c2"];
const SPARKLE_COLORS = ["#f7e7b6", "#e8cf8a", "#ffffff", "#f4c2c2"];

/**
 * Fixed, pointer-transparent layer of gently floating hearts and twinkling
 * sparkles. Positions are deterministic so they never jump on re-render.
 */
export default function FloatingParticles() {
  const prefersReducedMotion = useReducedMotion();
  const heartCount = prefersReducedMotion ? 6 : 18;
  const sparkleCount = prefersReducedMotion ? 4 : 10;

  const hearts = useMemo(
    () =>
      Array.from({ length: heartCount }, (_, i) => ({
        id: i,
        left: 3 + ((i * 37 + 11) % 94),
        top: 4 + ((i * 53 + 7) % 90),
        size: 11 + ((i * 7) % 15),
        color: HEART_COLORS[i % HEART_COLORS.length],
        duration: 6.5 + ((i * 3) % 6),
        delay: -((i * 1.7) % 8),
        drift: (i % 2 === 0 ? 1 : -1) * (16 + ((i * 11) % 26)),
        rise: 22 + ((i * 13) % 38),
        rotate: i % 2 === 0 ? 26 : -26,
        opacity: 0.32 + ((i * 5) % 30) / 100,
      })),
    [heartCount]
  );

  const sparkles = useMemo(
    () =>
      Array.from({ length: sparkleCount }, (_, i) => ({
        id: i,
        left: 4 + ((i * 29 + 9) % 91),
        top: 5 + ((i * 41 + 13) % 86),
        size: 11 + ((i * 5) % 11),
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        duration: 3.2 + ((i * 7) % 4),
        delay: -((i * 1.3) % 6),
      })),
    [sparkleCount]
  );

  return (
    <div className="floating-particles" aria-hidden="true">
      {hearts.map((h) => (
        <motion.span
          key={`heart-${h.id}`}
          className="floating-petal"
          style={{
            left: `${h.left}%`,
            top: `${h.top}%`,
            width: h.size,
            height: h.size,
            color: h.color,
            opacity: h.opacity,
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, -h.rise, 0],
                  x: [0, h.drift, 0],
                  rotate: [0, h.rotate, 0],
                }
          }
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Heart size={h.size} fill="currentColor" strokeWidth={0} />
        </motion.span>
      ))}

      {sparkles.map((s) => (
        <motion.span
          key={`sparkle-${s.id}`}
          className="floating-sparkle"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            color: s.color,
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  opacity: [0.12, 0.85, 0.12],
                  scale: [0.7, 1.15, 0.7],
                  rotate: [0, 24, 0],
                }
          }
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Sparkles size={s.size} strokeWidth={1.6} />
        </motion.span>
      ))}
    </div>
  );
}
