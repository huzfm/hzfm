"use client";
import { useRef, type ReactNode, type PointerEvent } from "react";

// Subtle 3D tilt toward the mouse, with an optional soft glare.
// Mouse only, and off for visitors who prefer reduced motion.
export default function Tilt({
  children,
  max = 6,
  lift = 1,
  glare = false,
  className = "",
}: {
  children: ReactNode;
  max?: number; // degrees
  lift?: number; // scale while hovered
  glare?: boolean;
  className?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const shine = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !el.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (!el.current) return;
      el.current.style.transform = `perspective(700px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) scale(${lift})`;
      if (shine.current) {
        shine.current.style.opacity = "1";
        shine.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.18), transparent 50%)`;
      }
    });
  };

  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    if (el.current) el.current.style.transform = "";
    if (shine.current) shine.current.style.opacity = "0";
  };

  return (
    <div
      ref={el}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`tilt relative ${className}`}
    >
      {children}
      {glare && (
        <div
          ref={shine}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
        />
      )}
    </div>
  );
}
