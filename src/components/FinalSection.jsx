import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import sunsetImage from "../assets/images/customer photo 3.jpeg";
import { MESSAGES } from "../data/messages";

/**
 * Beautiful closing screen with photo background and fade-out animation.
 */
export default function FinalSection() {
  return (
    <section className="final-section reveal" id="final">
      <div className="final-bg" aria-hidden="true">
        <img
          src={sunsetImage}
          alt=""
          className="final-bg-image"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="final-overlay" aria-hidden="true" />

      <div className="final-inner">
        <motion.div
          className="final-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
        >
          <motion.div
            className="final-ornament"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            aria-hidden="true"
          >
            <Sparkles size={18} />
            <Heart size={16} fill="currentColor" strokeWidth={0} />
            <Sparkles size={18} />
          </motion.div>

          <motion.h1
            className="final-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            {MESSAGES.final.title}
          </motion.h1>

          <motion.div
            className="final-signature"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75 }}
          >
            {MESSAGES.final.signature}
          </motion.div>

          <motion.p
            className="final-closing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            {MESSAGES.final.closing}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
