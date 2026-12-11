
"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export default function HeroMotion({ children, className = "" }) {
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      timeline
        .fromTo(
          "[data-hero-item]",
          {
            y: 45,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.13,
          }
        )
        .fromTo(
          "[data-hero-visual]",
          {
            y: 55,
            opacity: 0,
            scale: 0.94,
            rotate: 3,
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotate: 0,
            duration: 1.2,
          },
          "-=0.75"
        );
    }, container);

    return () => context.revert();
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
