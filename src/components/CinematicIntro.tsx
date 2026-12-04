
"use client";

import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import styles from "./CinematicIntro.module.css";

export default function CinematicIntro() {
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const frame = requestAnimationFrame(() => {
      setVisible(true);
    });

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 4500);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && !reducedMotion && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          <div className={styles.glow} />

          <motion.div
            className={styles.brand}
            initial={{
              opacity: 0,
              scale: 0.8,
              filter: "blur(15px)",
            }}
            animate={{
              opacity: 1,
              scale: 1,
              filter: "blur(0px)",
            }}
            transition={{
              duration: 1.5,
              delay: 0.3,
            }}
          >
            Stp<span>LYF</span>
          </motion.div>

          <motion.div
            className={styles.line}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{
              duration: 0.9,
              delay: 1.2,
            }}
          />

          <motion.p
            className={styles.tagline}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 1.6,
            }}
          >
            SIMPLIFY WORK. AMPLIFY LIFE.
          </motion.p>

          <motion.p
            className={styles.description}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 1,
              delay: 2.3,
            }}
          >
            Artificial Intelligence &middot; Automation
            &middot; Software &middot; Innovation
          </motion.p>

          <button
            type="button"
            className={styles.skip}
            onClick={() => setVisible(false)}
          >
            Skip intro &rarr;
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
