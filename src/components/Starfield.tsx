
"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  speed: number;
  angle: number;
  orbitRadius: number;
  driftRadius: number;
  driftSpeed: number;
  phase: number;
  color: string;
}

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let stars: Star[] = [];

    // Animation settings
    const STAR_COUNT = 1000;
    const SWARM_RADIUS = 240;
    const ORBIT_SPEED = 0.0005;
    const IDLE_MOVEMENT = 75;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const mouse = {
      x: 0,
      y: 0,
      active: false,
    };

    function resize() {
      if (!canvas || !ctx) return;

      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        width < 768 ? 1.25 : 2
      );

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 250 : STAR_COUNT;

      stars = Array.from({ length: count }, () => {
        const x = Math.random() * width;
        const y = Math.random() * height;

        return {
          x,
          y,
          baseX: x,
          baseY: y,

        size: width < 768
  ? 0.8 + Math.random() * 1.3
  : 0.3 + Math.random() * 1.2,

          speed: 0.015 + Math.random() * 0.045,

          angle: Math.random() * Math.PI * 2,

          orbitRadius:
            8 + Math.random() * Math.min(SWARM_RADIUS, width * 0.45),

          driftRadius:
            20 + Math.random() * IDLE_MOVEMENT,

          driftSpeed:
            0.00015 + Math.random() * 0.0005,

          phase: Math.random() * Math.PI * 2,

          color:
            Math.random() < 0.2
              ? "#b5f542"
              : "#ffffff",
        };
      });
    }

   
function handlePointerMove(event: PointerEvent) {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
  mouse.active = true;
}

    function resetPointer() {
      mouse.active = false;
    }

    function animate(time: number) {
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        let targetX = star.baseX;
        let targetY = star.baseY;

        if (!reducedMotion) {
          if (mouse.active) {
            // Every star follows the cursor
            // while continuously orbiting.

            const angle =
              star.angle + time * ORBIT_SPEED;

            targetX =
              mouse.x +
              Math.cos(angle) * star.orbitRadius;

            targetY =
              mouse.y +
              Math.sin(angle) * star.orbitRadius;
          } else {
            // Continuous independent movement
            // even without cursor interaction.

            targetX =
              star.baseX +
              Math.sin(
                time * star.driftSpeed + star.phase
              ) *
                star.driftRadius;

            targetY =
              star.baseY +
              Math.cos(
                time * star.driftSpeed * 0.7 +
                  star.phase
              ) *
                star.driftRadius;
          }
        }

        // Smooth transitions between both modes

        star.x += (targetX - star.x) * star.speed;
        star.y += (targetY - star.y) * star.speed;

        // Continuous star twinkling

        const brightness = reducedMotion
          ? 0.7
          : 0.4 +
            0.55 *
              (0.5 +
                0.5 *
                  Math.sin(
                    time * 0.0015 + star.phase
                  ));

        ctx.globalAlpha = brightness;
        ctx.fillStyle = star.color;

        ctx.beginPath();

        ctx.arc(
          star.x,
          star.y,
          star.size,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (!reducedMotion && !document.hidden) {
        animationId = requestAnimationFrame(animate);
      }
    }

    function handleResize() {
      resize();

      if (reducedMotion) {
        animate(0);
      }
    }

    function handleVisibility() {
      cancelAnimationFrame(animationId);
      resetPointer();
      if (!document.hidden) animationId = requestAnimationFrame(animate);
    }
    document.addEventListener("visibilitychange", handleVisibility);
    resize();

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointerup", resetPointer);
    window.addEventListener("pointercancel", resetPointer);
    window.addEventListener(
      "pointermove",
      handlePointerMove
    );

    window.addEventListener("blur", resetPointer);

    document.documentElement.addEventListener(
      "pointerleave",
      resetPointer
    );

    animationId = requestAnimationFrame(animate);

    
return () => {
  cancelAnimationFrame(animationId);
  document.removeEventListener("visibilitychange", handleVisibility);

  window.removeEventListener("resize", handleResize);
  window.removeEventListener("pointermove", handlePointerMove);
  window.removeEventListener("blur", resetPointer);

  window.removeEventListener("pointerup", resetPointer);
  window.removeEventListener("pointercancel", resetPointer);

  document.documentElement.removeEventListener(
    "pointerleave",
    resetPointer
  );
};

  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="starfield-canvas"
      aria-hidden="true"
    />
  );
}
