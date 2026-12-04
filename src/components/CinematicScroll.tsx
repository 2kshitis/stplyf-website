
"use client";

import {
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export default function CinematicScroll() {
  const { scrollYProgress } = useScroll();
  const reducedMotion = useReducedMotion();

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="scroll-progress"
      style={{
        scaleX: reducedMotion
          ? scrollYProgress
          : progress,
      }}
      aria-hidden="true"
    />
  );
}
