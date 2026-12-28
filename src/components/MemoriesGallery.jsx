import { useState } from "react";
import { Expand, Heart, Sparkles } from "lucide-react";
import { GALLERY_IMAGES, MESSAGES } from "../data/messages";
import Lightbox from "./Lightbox";

/**
 * Elegant photo gallery with premium cards, hover effects, a decorative
 * friendship note card and an accessible lightbox.
 */
export default function MemoriesGallery() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openAt = (index) => {
    setCurrentIndex(index);
    setIsOpen(true);
  };

  return (
    <section className="gallery-section reveal" id="gallery">
      <div className="container">
        <div className="section-header">
          <span className="section-label">{MESSAGES.gallery.label}</span>
          <h2 className="section-title">{MESSAGES.gallery.title}</h2>
          <p className="section-subtitle">{MESSAGES.gallery.intro}</p>
        </div>

        <div className="gallery-grid">
          {GALLERY_IMAGES.map((photo, index) => (
            <article
              key={photo.id}
              className="gallery-card"
              onClick={() => openAt(index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openAt(index);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Open photo ${index + 1}: ${photo.title || photo.alt}`}
            >
              <div className="gallery-card-media">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                />
                <span className="gallery-card-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="gallery-card-zoom" aria-hidden="true">
                  <Expand size={15} />
                </span>
                <div className="gallery-card-overlay">
                  <span className="gallery-card-title">
                    {photo.title || MESSAGES.gallery.lightboxAlt}
                  </span>
                  <span className="gallery-card-caption">{photo.caption}</span>
                </div>
              </div>
            </article>
          ))}

          <article className="gallery-note-card" aria-label="A note from the heart">
            <Sparkles className="gallery-note-icon" size={22} aria-hidden="true" />
            <Heart size={26} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            <h3>{MESSAGES.gallery.noteTitle}</h3>
            <p>{MESSAGES.gallery.noteText}</p>
            <span className="gallery-note-tag">{MESSAGES.signature}</span>
          </article>
        </div>
      </div>

      {isOpen && (
        <Lightbox
          images={GALLERY_IMAGES}
          currentIndex={currentIndex}
          onClose={() => setIsOpen(false)}
        />
      )}
    </section>
  );
}
