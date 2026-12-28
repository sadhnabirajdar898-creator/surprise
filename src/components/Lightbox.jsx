import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Accessible photo lightbox.
 * Click the backdrop or press Escape to close.
 * Arrow keys navigate.
 */
export default function Lightbox({ images, currentIndex, onClose }) {
  const [activeIndex, setActiveIndex] = useState(currentIndex);
  const image = images[activeIndex];

  useEffect(() => {
    setActiveIndex(currentIndex);
  }, [currentIndex]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % images.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [images.length, onClose]);

  return (
    <motion.div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Photo lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <div className="lightbox-backdrop" onClick={onClose} />

      <motion.div
        className="lightbox-content"
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
      >
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Close lightbox"
        >
          <X size={24} strokeWidth={2.2} />
        </button>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeIndex}
            className="lightbox-image-wrap"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <img src={image.src} alt={image.alt} />
          </motion.div>
        </AnimatePresence>

        <div className="lightbox-bar">
          <div className="lightbox-caption">
            <strong>{image.title || image.alt}</strong>
            <span>{image.caption || image.alt}</span>
          </div>

          <div className="lightbox-nav">
            <button
              type="button"
              className="lightbox-nav-btn lightbox-nav-prev"
              onClick={() =>
                setActiveIndex((i) => (i - 1 + images.length) % images.length)
              }
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} strokeWidth={2.2} />
            </button>
            <span className="lightbox-counter">
              {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              className="lightbox-nav-btn lightbox-nav-next"
              onClick={() =>
                setActiveIndex((i) => (i + 1) % images.length)
              }
              aria-label="Next photo"
            >
              <ChevronRight size={22} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
