"use client";
import { useEffect } from "react";

// Publishes the eased mouse position as CSS variables on <html>:
//   --mx, --my  from -1 (left/top) to 1 (right/bottom)
// so any element can react in 3D from plain CSS (see "3D depth" in globals.css).
export default function PointerDepth() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const root = document.documentElement.style;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;

    const tick = () => {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      root.setProperty("--mx", cur.x.toFixed(4));
      root.setProperty("--my", cur.y.toFixed(4));
      const settled = Math.abs(target.x - cur.x) < 0.001 && Math.abs(target.y - cur.y) < 0.001;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      root.removeProperty("--mx");
      root.removeProperty("--my");
    };
  }, []);

  return null;
}
