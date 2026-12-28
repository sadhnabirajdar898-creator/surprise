import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
} from "lucide-react";
import { GALLERY_IMAGES, MESSAGES } from "../data/messages";
import Lightbox from "./Lightbox";

const AUTOPLAY_MS = 5000;

const slideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 56 : -56,
    scale: 1.035,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      opacity: { duration: 0.65, ease: "easeOut" },
      x: { duration: 0.7, ease: [0.23, 1, 0.32, 1] },
      scale: { duration: 5.2, ease: "linear" },
    },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -56 : 56,
    scale: 1.01,
    transition: {
      opacity: { duration: 0.55, ease: "easeIn" },
      x: { duration: 0.6, ease: "easeIn" },
    },
  }),
};

/**
 * Automatic cinematic photo slideshow using all gallery photos.
 * Features smooth crossfade/slide transitions, Previous & Next controls,
 * thumbnails, progress bar, pause toggle, swipe support and a lightbox.
 */
export default function PhotoSlideshow() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef(null);

  const total = GALLERY_IMAGES.length;

  const next = useCallback(() => {
    setDirection(1);
    setIndex((i) => (i + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((i) => (i - 1 + total) % total);
  }, [total]);

  const goTo = (target) => {
    if (target === index) return;
    setDirection(target > index ? 1 : -1);
    setIndex(target);
  };

  const autoplayStopped = isPaused || lightboxOpen;

  // Automatic slideshow (timer restarts whenever the slide changes)
  useEffect(() => {
    if (autoplayStopped) return undefined;
    const timer = window.setTimeout(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, autoplayStopped, total]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (lightboxOpen) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen, next, prev]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    if (delta < 0) next();
    else prev();
  };

  const image = GALLERY_IMAGES[index];
  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="slideshow-section reveal" id="slideshow">
      <div className="slideshow-bg" aria-hidden="true" />

      <div className="container">
        <div className="section-header section-header--light">
          <span className="section-label">{MESSAGES.slideshow.label}</span>
          <h2 className="section-title">{MESSAGES.slideshow.title}</h2>
          <p className="section-subtitle">{MESSAGES.slideshow.intro}</p>
        </div>

        <div className="slideshow-showcase">
          <div
            className="slideshow-stage"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={index}
                className="slideshow-slide"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <div
                  className="slideshow-slide-backdrop"
                  style={{ backgroundImage: `url(${image.src})` }}
                  aria-hidden="true"
                />
                <img
                  className="slideshow-image"
                  src={image.src}
                  alt={image.alt}
                  loading="eager"
                  decoding="async"
                  draggable="false"
                />
              </motion.div>
            </AnimatePresence>

            <div className="slideshow-shade" aria-hidden="true" />

            <span className="slideshow-counter" aria-live="polite">
              <strong>{pad(index + 1)}</strong>
              <span className="slideshow-counter-sep">/</span>
              {pad(total)}
            </span>

            <button
              type="button"
              className="slideshow-autoplay"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={
                isPaused
                  ? "Resume automatic slideshow"
                  : "Pause automatic slideshow"
              }
              aria-pressed={isPaused}
            >
              {isPaused ? (
                <Play size={13} aria-hidden="true" />
              ) : (
                <Pause size={13} aria-hidden="true" />
              )}
              <span>{isPaused ? "Paused" : "Auto play"}</span>
            </button>

            <button
              type="button"
              className="slideshow-btn slideshow-btn-prev"
              onClick={prev}
              aria-label="Previous photo"
            >
              <ChevronLeft size={26} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="slideshow-btn slideshow-btn-next"
              onClick={next}
              aria-label="Next photo"
            >
              <ChevronRight size={26} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="slideshow-expand"
              onClick={() => setLightboxOpen(true)}
              aria-label="View photo full screen"
            >
              <Expand size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="slideshow-panel">
            <div className="slideshow-meta">
              <div className="slideshow-meta-text">
                <span className="slideshow-kicker">
                  Memory {pad(index + 1)} of {pad(total)}
                </span>
                <h3 className="slideshow-title">
                  {image.title || image.alt}
                </h3>
                <p className="slideshow-caption">{image.caption}</p>
              </div>

              <div className="slideshow-dots" role="group" aria-label="Choose a photo">
                {GALLERY_IMAGES.map((photo, i) => (
                  <button
                    key={photo.id}
                    type="button"
                    className={`slideshow-dot${i === index ? " active" : ""}`}
                    onClick={() => goTo(i)}
                    aria-label={`Go to photo ${i + 1}: ${photo.title || photo.alt}`}
                    aria-current={i === index ? "true" : undefined}
                  />
                ))}
              </div>
            </div>

            <div
              className="slideshow-thumbs"
              role="group"
              aria-label="Photo thumbnails"
              style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
            >
              {GALLERY_IMAGES.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  className={`slideshow-thumb${i === index ? " active" : ""}`}
                  onClick={() => goTo(i)}
                  aria-label={`Show photo ${i + 1}: ${photo.title || photo.alt}`}
                  aria-current={i === index ? "true" : undefined}
                >
                  <img src={photo.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>

            <div className="slideshow-progress" aria-hidden="true">
              <span
                key={`${index}-${autoplayStopped ? "paused" : "running"}`}
                className={`slideshow-progress-bar${autoplayStopped ? " is-paused" : ""}`}
                style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
              />
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <Lightbox
          images={GALLERY_IMAGES}
          currentIndex={index}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </section>
  );
}
