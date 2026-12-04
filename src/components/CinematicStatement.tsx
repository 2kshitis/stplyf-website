
"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

export default function CinematicStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [65, -65]
  );

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.75, 1],
    [0.3, 1, 1, 0.3]
  );

  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.95, 1, 0.95]
  );

  return (
    <section
      ref={sectionRef}
      className="cinematic-statement"
    >
      <div className="statement-glow" />

      <motion.div
        className="statement-content"
        style={{
          y: reducedMotion ? 0 : y,
          opacity: reducedMotion ? 1 : opacity,
          scale: reducedMotion ? 1 : scale,
        }}
      >
        <p className="statement-label">
          THE STPLYF PHILOSOPHY
        </p>

        <h2>
          Beyond automation.
          <span>Beyond intelligence.</span>
        </h2>

        <p className="statement-description">
          We believe technology should create
          possibilities, not complexity.
        </p>

        <div className="statement-line" />
      </motion.div>
    </section>
  );
}
