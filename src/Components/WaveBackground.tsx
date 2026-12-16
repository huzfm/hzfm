"use client";
import { useEffect, useRef } from "react";

// A rippling 3D floor of dots stretching to the horizon.
//  - the camera sways with the mouse
//  - the surface bulges up under the cursor
//  - clicking sends a shockwave across the floor
//  - the floor flows toward you as you scroll
// Plain 2D canvas with hand-rolled perspective: no WebGL, no dependencies.

const HALF_W = 22; // plane extends ±HALF_W on x
const NEAR = 1.2;
const DEPTH = 30; // how far the plane runs toward the horizon
const CAM_H = 1.9; // camera height above the plane

export default function WaveBackground({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(isDark);

  useEffect(() => {
    darkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, sx: -1, sy: -1, in: false };
    // Cursor position on the ground (eased), and its bump strength.
    const hover = { x: 0, gz: 0, tx: 0, tgz: 0, amp: 0 };
    const ripples: { x: number; gz: number; born: number }[] = [];
    let w = 0;
    let h = 0;
    let scrollZ = 0; // eased, so fast or momentum scrolling never makes the floor jump
    let scrollTarget = 0;
    // Phones: fewer dots (keeps it at full frame rate) and a gentler scroll flow.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let STEP = 0.5; // spacing between dots, world units
    const SCROLL_FLOW = touch ? 0.0025 : 0.006;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    // Camera parameters, recomputed each frame from the mouse.
    const cam = { f: 1, horizon: 0, cx: 0, cos: 1, sin: 0, x: 0, flow: 0 };

    const setCamera = () => {
      cam.f = Math.max(w, h) * 0.55;
      cam.horizon = h * (0.4 - mouse.y * 0.05);
      cam.cx = w / 2;
      const yaw = mouse.x * 0.2;
      cam.cos = Math.cos(yaw);
      cam.sin = Math.sin(yaw);
      cam.x = mouse.x * 1.4;
      cam.flow = t * 0.35 + scrollZ;
    };

    // World → screen. Returns null behind the camera.
    const project = (xw: number, yw: number, zw: number) => {
      const dx = xw - cam.x;
      const x = dx * cam.cos - zw * cam.sin;
      const z = dx * cam.sin + zw * cam.cos;
      if (z < 0.4) return null;
      return { sx: cam.cx + (x * cam.f) / z, sy: cam.horizon + ((CAM_H - yw) * cam.f) / z, z };
    };

    // Screen → point on the ground (y = 0), in ground coordinates.
    const unproject = (sx: number, sy: number) => {
      if (sy <= cam.horizon + 2) return null;
      const z = (CAM_H * cam.f) / (sy - cam.horizon);
      const x = ((sx - cam.cx) * z) / cam.f;
      const dx = x * cam.cos + z * cam.sin;
      const zw = -x * cam.sin + z * cam.cos;
      return { x: dx + cam.x, gz: zw + cam.flow };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, touch ? 1 : 1.5);
      w = window.innerWidth;
      STEP = w < 768 ? 0.8 : 0.5;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw();
    };

    // Mouse only: a finger dragging to scroll shouldn't swing the camera around.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.sx = e.clientX;
      mouse.sy = e.clientY;
      mouse.in = true;
    };
    const onLeave = () => (mouse.in = false);

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const g = unproject(e.clientX, e.clientY);
      if (!g) return;
      ripples.push({ ...g, born: t });
      if (ripples.length > 6) ripples.shift();
    };

    // <body> is this site's scroll container, so read whichever is scrolling.
    const onScroll = () => {
      const y = document.body.scrollTop || document.documentElement.scrollTop;
      scrollTarget = y * SCROLL_FLOW;
      if (still) {
        scrollZ = scrollTarget;
        draw();
      }
    };

    const height = (x: number, gz: number) => {
      let y =
        0.42 * Math.sin(x * 0.3 + t * 0.7) * Math.cos(gz * 0.22 + t * 0.5) +
        0.2 * Math.sin((x + gz) * 0.45 - t * 0.9);

      if (hover.amp > 0.01) {
        const d2 = (x - hover.x) ** 2 + (gz - hover.gz) ** 2;
        y += hover.amp * 1.1 * Math.exp(-d2 / 3.5);
      }
      for (const r of ripples) {
        const age = t - r.born;
        const d = Math.hypot(x - r.x, gz - r.gz);
        const front = d - age * 5;
        y += 0.9 * Math.exp(-front * front * 0.8) * Math.cos(front * 2.2) * Math.exp(-age * 0.7);
      }
      return y;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const dark = darkRef.current;
      const base = dark ? "rgb(209,213,219)" : "rgb(107,114,128)";
      const crest = dark ? "rgb(255,255,255)" : "rgb(55,65,81)";
      const peak = dark ? 1 : 0.85;
      setCamera();

      // Drop ripples that have faded out.
      while (ripples.length && t - ripples[0].born > 6) ripples.shift();

      /* the dot floor, back to front */
      const offset = ((cam.flow % STEP) + STEP) % STEP;
      const cols = Math.round((HALF_W * 2) / STEP);
      const rows = Math.round(DEPTH / STEP);
      let style = "";

      for (let r = rows; r >= 0; r--) {
        const zWorld = NEAR + r * STEP - offset;
        const gz = zWorld + cam.flow; // ground coordinate: the wave stays fixed to it
        const fade = 1 - zWorld / (DEPTH + NEAR);
        for (let c = 0; c <= cols; c++) {
          const xWorld = -HALF_W + c * STEP;
          const y = height(xWorld, gz);
          const p = project(xWorld, y, zWorld);
          if (!p || p.sx < -4 || p.sx > w + 4 || p.sy > h + 4) continue;

          const edge = Math.min(1, (1 - Math.abs(xWorld) / HALF_W) * 3);
          const a = peak * fade * fade * edge * Math.max(0.45, Math.min(1, 0.7 + y * 0.5));
          if (a < 0.02) continue;

          const want = y > 0.55 ? crest : base;
          if (want !== style) ctx.fillStyle = style = want;
          const size = Math.max(1.3, 3.8 / Math.sqrt(p.z)) * (1 + Math.max(0, y) * 0.5);
          ctx.globalAlpha = Math.min(1, a);
          ctx.fillRect(p.sx - size / 2, p.sy - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      // Frame-rate independent easing toward the scroll position.
      scrollZ += (scrollTarget - scrollZ) * (1 - Math.exp(-dt * 3));

      setCamera();
      const g = mouse.in ? unproject(mouse.sx, mouse.sy) : null;
      if (g) {
        hover.tx = g.x;
        hover.tgz = g.gz;
      }
      hover.x += (hover.tx - hover.x) * 0.15;
      hover.gz += (hover.tgz - hover.gz) * 0.15;
      hover.amp += ((g ? 1 : 0) - hover.amp) * 0.06;

      draw();
      raf = requestAnimationFrame(loop);
    };

    // Pause when the tab is hidden.
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    onScroll();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
  );
}
