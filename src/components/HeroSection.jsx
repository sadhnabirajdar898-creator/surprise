import { motion } from "framer-motion";
import { ArrowRight, Cake, CirclePlay, Heart, Sparkles } from "lucide-react";
import customerPhoto1Img from "../assets/images/customer photo.jpeg";
import customerPhoto2Img from "../assets/images/customer photo 2.jpeg";
import sunsetImage from "../assets/images/customer photo 3.jpeg";
import customerPhoto3bImg from "../assets/images/customer photo3.jpeg";
import { MESSAGES } from "../data/messages";

const easeOut = [0.23, 1, 0.32, 1];
const BUNTING_FLAGS = Array.from({ length: 21 }, (_, i) => i);
const FLAG_COLORS = ["burgundy", "gold", "rose", "blush", "gold"];

/**
 * Festive birthday hero: greeting, Marathi hashtag, calls to action and a
 * layered photo collage surrounded by bunting, balloons and sparkles.
 */
export default function HeroSection({ onOpenFinale }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="hero-section reveal reveal-delay-1" id="hero">
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-blob hero-blob-1" />
        <span className="hero-blob hero-blob-2" />
        <span className="hero-blob hero-blob-3" />
      </div>

      {/* Bunting garland under the navigation */}
      <div className="bunting" aria-hidden="true">
        <span className="bunting-string" />
        <div className="bunting-flags">
          {BUNTING_FLAGS.map((i) => (
            <span
              key={i}
              className={`bunting-flag bunting-flag--${FLAG_COLORS[i % FLAG_COLORS.length]}`}
              style={{ animationDelay: `${(i % 6) * 0.28}s` }}
            />
          ))}
        </div>
      </div>

      {/* Floating balloons */}
      <div className="hero-balloons" aria-hidden="true">
        <span className="balloon balloon-burgundy hero-balloon-1" />
        <span className="balloon balloon-rose hero-balloon-2" />
        <span className="balloon balloon-gold hero-balloon-3" />
        <span className="balloon balloon-blush hero-balloon-4" />
        <span className="balloon balloon-burgundy hero-balloon-5" />
      </div>

      <div className="container">
        <div className="hero-grid">
          <div className="hero-text">
            <motion.span
              className="hero-pill"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: "easeOut" }}
            >
              <Sparkles size={15} aria-hidden="true" />
              {MESSAGES.hero.label}
            </motion.span>

            <motion.h1
              className="hero-title"
              aria-label={`${MESSAGES.hero.headingTop} ${MESSAGES.hero.headingName}`}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.12, ease: easeOut }}
            >
              <span className="hero-title-top">{MESSAGES.hero.headingTop}</span>
              <span className="hero-name">{MESSAGES.hero.headingName}</span>
            </motion.h1>

            <motion.div
              className="hero-hashtag-row"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22, ease: easeOut }}
            >
              <span className="hero-hashtag">{MESSAGES.signature}</span>
              <span className="hero-hashtag-line" aria-hidden="true" />
            </motion.div>

            <motion.p
              className="hero-wish"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: easeOut }}
            >
              {MESSAGES.hero.wish.lead}{" "}
              <span className="accent">{MESSAGES.hero.wish.accent}</span>{" "}
              {MESSAGES.hero.wish.tail}
            </motion.p>

            <motion.p
              className="hero-subtitle"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.36, ease: easeOut }}
            >
              {MESSAGES.hero.subtitle}
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.44, ease: easeOut }}
            >
              <button
                type="button"
                className="btn-primary"
                onClick={() => scrollTo("slideshow")}
              >
                <CirclePlay size={19} aria-hidden="true" />
                {MESSAGES.hero.ctaPrimary}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={onOpenFinale}
              >
                <Sparkles size={16} aria-hidden="true" />
                {MESSAGES.hero.ctaSecondary}
              </button>
            </motion.div>

            <motion.p
              className="hero-greeting"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.54, ease: easeOut }}
            >
              <Heart size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              {MESSAGES.hero.greeting}
            </motion.p>
          </div>

          {/* Layered photo collage */}
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, x: 28, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.95, delay: 0.25, ease: easeOut }}
          >
            <div className="hero-visual-glow" aria-hidden="true" />
            <div className="hero-ring" aria-hidden="true" />

            <div className="hero-main-frame">
              <img
                className="hero-photo"
                src={customerPhoto1Img}
                alt="Two friends in sunglasses standing together outdoors"
                loading="eager"
                decoding="async"
              />
              <span className="hero-frame-shine" aria-hidden="true" />
            </div>

            <div className="hero-polaroid hero-polaroid--1">
              <img
                src={sunsetImage}
                alt="Two friends sharing a laugh by the lake at sunset"
                loading="eager"
                decoding="async"
              />
            </div>

            <div className="hero-polaroid hero-polaroid--2">
              <img
                src={customerPhoto3bImg}
                alt="Two friends taking a selfie together inside a shop"
                loading="eager"
                decoding="async"
              />
            </div>

            <div className="hero-polaroid hero-polaroid--3">
              <img
                src={customerPhoto2Img}
                alt="Two friends taking a selfie together indoors"
                loading="lazy"
                decoding="async"
              />
            </div>

            <motion.div
              className="hero-seal"
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Cake size={22} aria-hidden="true" />
              <span>
                Special
                <br />
                Day
              </span>
            </motion.div>

            <span className="hero-sparkle hero-sparkle--1" aria-hidden="true">✦</span>
            <span className="hero-sparkle hero-sparkle--2" aria-hidden="true">✦</span>
            <span className="hero-sparkle hero-sparkle--3" aria-hidden="true">✦</span>
            <span className="hero-sparkle hero-sparkle--4" aria-hidden="true">✧</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
