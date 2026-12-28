import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Mail, MailOpen, X } from "lucide-react";
import { MESSAGES } from "../data/messages";

/**
 * Animated envelope that opens into a letter with a personal birthday message.
 */
export default function SpecialMessage() {
  const [isOpen, setIsOpen] = useState(false);
  const [flapOpen, setFlapOpen] = useState(false);
  const timerRef = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
    },
    []
  );

  const handleEnvelopeClick = () => {
    if (flapOpen) return;
    setFlapOpen(true);
    timerRef.current = window.setTimeout(() => setIsOpen(true), 520);
  };

  const closeLetter = () => {
    setIsOpen(false);
    setFlapOpen(false);
  };

  return (
    <section className="message-section reveal" id="message">
      <div className="container">
        <div className="section-header">
          <span className="section-label">{MESSAGES.message.label}</span>
          <h2 className="section-title">{MESSAGES.message.title}</h2>
        </div>

        <div className="letter-wrapper">
          <AnimatePresence mode="wait" initial={false}>
            {!isOpen ? (
              <motion.div
                key="envelope"
                className="envelope"
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.92 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEnvelopeClick}
                role="button"
                tabIndex={0}
                aria-label="Open the birthday letter"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleEnvelopeClick();
                  }
                }}
              >
                <div className="envelope-back" />
                <motion.div
                  className="envelope-flap"
                  animate={{
                    rotateX: flapOpen ? -140 : 0,
                  }}
                  transition={{ duration: 0.55, ease: "easeInOut" }}
                />
                <div className="envelope-heart">
                  <Mail size={24} strokeWidth={2} />
                </div>
                <div className="envelope-glow" />
                <span className="envelope-hint">Tap to open your letter</span>
              </motion.div>
            ) : (
              <motion.div
                key="letter"
                className="letter"
                initial={{ opacity: 0, scale: 0.9, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
              >
                <button
                  type="button"
                  className="letter-close"
                  onClick={closeLetter}
                  aria-label={MESSAGES.message.closeButton}
                >
                  <X size={20} strokeWidth={2.5} />
                </button>
                <div className="letter-content">
                  <div className="letter-seal">
                    <MailOpen size={22} strokeWidth={2} />
                  </div>
                  <h3 className="letter-heading">
                    {MESSAGES.message.letterHeading}
                  </h3>
                  <p className="letter-body">
                    {MESSAGES.message.letterBody.split("\n").map((line, i) =>
                      line ? (
                        <span
                          key={i}
                          style={{ display: "block", marginBottom: "0.9rem" }}
                        >
                          {line}
                        </span>
                      ) : null
                    )}
                  </p>
                  <div className="letter-signature">
                    <Heart size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                    <span>{MESSAGES.signature}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
