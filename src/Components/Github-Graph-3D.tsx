"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";

type Day = { date: string; count: number; level: number };
type Cell = Day & { gx: number; gy: number; h: number; wk: number };
type Poly = { pts: number[]; cell: Cell };

// GitHub's own contribution colours, level 0 → 4
const PALETTES = {
  dark: ["#1b2129", "#0e4429", "#006d32", "#26a641", "#39d353"],
  light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MAX_H = 4.6; // tallest bar, in cell units
const BASE_YAW = -0.5;
const BASE_PITCH = 0.62;

function shade(hex: string, f: number, lift = 0) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(Math.min(255, v * f + (255 - v * f) * lift));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

function inPoly(px: number, py: number, p: number[]) {
  let inside = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [p[i], p[i + 1], p[j], p[j + 1]];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const formatDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

export default function GithubGraph3D({
  username,
  onError,
}: {
  username: string;
  onError?: () => void;
}) {
  const { isDark } = useTheme();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(isDark);
  const onErrorRef = useRef(onError);
  const [days, setDays] = useState<Day[] | null>(null);
  const [total, setTotal] = useState(0);
  const [tip, setTip] = useState<{ x: number; y: number; day: Day } | null>(null);

  useEffect(() => {
    darkRef.current = isDark;
    onErrorRef.current = onError;
  }, [isDark, onError]);

  useEffect(() => {
    let alive = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((data: { total?: { lastYear?: number }; contributions: Day[] }) => {
        if (!alive) return;
        setDays(data.contributions);
        setTotal(
          data.total?.lastYear ?? data.contributions.reduce((a, d) => a + d.count, 0)
        );
      })
      .catch(() => alive && onErrorRef.current?.());
    return () => {
      alive = false;
    };
  }, [username]);

  const { cells, weeks, months } = useMemo(() => {
    if (!days?.length) return { cells: [] as Cell[], weeks: 0, months: [] as { gx: number; label: string }[] };
    const max = Math.max(1, ...days.map((d) => d.count));
    const offset = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    const weeks = Math.ceil((days.length + offset) / 7);
    const months: { gx: number; label: string }[] = [];
    let lastMonth = -1;
    let lastWeek = -10;
    const cells = days.map((d, i) => {
      const week = Math.floor((i + offset) / 7);
      const dow = (i + offset) % 7;
      const gx = week - weeks / 2 + 0.5;
      const m = new Date(d.date + "T00:00:00Z").getUTCMonth();
      if (m !== lastMonth) {
        if (week - lastWeek >= 3) months.push({ gx, label: MONTHS[m] });
        lastMonth = m;
        lastWeek = week;
      }
      return {
        ...d,
        gx,
        gy: 3 - dow, // Sunday at the back, like GitHub's top row
        h: d.count === 0 ? 0.06 : 0.35 + (MAX_H - 0.35) * Math.sqrt(d.count / max),
        wk: week / Math.max(1, weeks - 1),
      };
    });
    return { cells, weeks, months };
  }, [days]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !cells.length) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let yaw = BASE_YAW;
    let pitch = BASE_PITCH;
    let grow = reduce ? 1 : 0;
    let scale = 0;
    let mx = 0;
    let my = 0;
    let visible = false;
    let lastInteract = 0;
    let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
    let pointer: { x: number; y: number } | null = null;
    let pointerMoved = false;
    let hover: Cell | null = null;
    let polys: Poly[] = [];
    let raf = 0;

    const resize = () => {
      W = wrap.clientWidth;
      H = Math.round(Math.min(340, Math.max(220, W * 0.42)));
      dpr = window.devicePixelRatio || 1;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.height = `${H}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      drag = { ...p, yaw, pitch };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      setTip(null);
      hover = null;
    };
    const onMove = (e: PointerEvent) => {
      pointer = local(e);
      pointerMoved = true;
      lastInteract = performance.now();
      if (drag) {
        yaw = drag.yaw + (pointer.x - drag.x) * 0.008;
        pitch = Math.min(1.35, Math.max(0.2, drag.pitch - (pointer.y - drag.y) * 0.005));
      }
    };
    const onUp = () => {
      drag = null;
      canvas.style.cursor = "grab";
      lastInteract = performance.now();
    };
    const onLeave = () => {
      pointer = null;
      hover = null;
      setTip(null);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    const plateX = weeks / 2 + 0.6;

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !W) return;

      if (grow < 1) grow = Math.min(1, grow + 0.012);
      if (!reduce && !drag && !pointer && t - lastInteract > 2500) {
        const target = BASE_YAW + 0.38 * Math.sin(t * 0.00025);
        yaw += (target - yaw) * 0.02;
        pitch += (BASE_PITCH - pitch) * 0.02;
      }

      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const sp = Math.sin(pitch);
      const cp = Math.cos(pitch);
      const depth = (x: number, y: number) => x * s + y * c;
      const proj = (x: number, y: number, z: number): [number, number] => [
        x * c - y * s,
        -(depth(x, y) * sp + z * cp),
      ];

      // Fit the whole scene (plate + tallest possible bars + labels) to the canvas
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const x of [-plateX, plateX])
        for (const y of [-4.9, 4.1])
          for (const z of [-0.3, MAX_H]) {
            const [px, py] = proj(x, y, z);
            x0 = Math.min(x0, px); x1 = Math.max(x1, px);
            y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          }
      const target = Math.min((W - 24) / (x1 - x0), (H - 24) / (y1 - y0));
      const k = scale ? 0.12 : 1;
      scale += (target - scale) * k;
      mx += ((x0 + x1) / 2 - mx) * k;
      my += ((y0 + y1) / 2 - my) * k;
      const toScreen = (x: number, y: number, z: number) => {
        const [px, py] = proj(x, y, z);
        return [W / 2 + (px - mx) * scale, H / 2 + (py - my) * scale];
      };

      const dark = darkRef.current;
      const palette = dark ? PALETTES.dark : PALETTES.light;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";

      const nextPolys: Poly[] = [];
      const face = (pts: number[], fill: string, cell?: Cell) => {
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 0.5;
        ctx.stroke();
        if (cell) nextPolys.push({ pts, cell });
      };
      const box = (
        ax: number, bx: number, ay: number, by: number, z0: number, z1: number,
        color: string, lift = 0, cell?: Cell
      ) => {
        const sides: [number, number, number, number, number, number][] = [
          [ax, ay, ax, by, -1, 0],
          [bx, by, bx, ay, 1, 0],
          [bx, ay, ax, ay, 0, -1],
          [ax, by, bx, by, 0, 1],
        ];
        for (const [px, py, qx, qy, nx, ny] of sides) {
          if (nx * s + ny * c >= 0) continue; // faces away from camera
          const f = 0.62 + 0.18 * (nx * c - ny * s);
          face(
            [...toScreen(px, py, z0), ...toScreen(qx, qy, z0), ...toScreen(qx, qy, z1), ...toScreen(px, py, z1)],
            shade(color, f, lift),
            cell
          );
        }
        face(
          [...toScreen(ax, ay, z1), ...toScreen(bx, ay, z1), ...toScreen(bx, by, z1), ...toScreen(ax, by, z1)],
          shade(color, 1, lift),
          cell
        );
      };

      // Base plate
      box(-plateX, plateX, -4.1, 4.1, -0.3, 0, dark ? "#0d1117" : "#f6f8fa");

      // Bars, far to near
      const order = cells.slice().sort((a, b) => depth(b.gx, b.gy) - depth(a.gx, a.gy));
      for (const cell of order) {
        const p = Math.min(1, Math.max(0, grow * 1.8 - cell.wk * 0.8));
        const e = 1 - Math.pow(1 - p, 3);
        const hh = Math.max(0.04, cell.h * e);
        const r = 0.41;
        box(cell.gx - r, cell.gx + r, cell.gy - r, cell.gy + r, 0, hh,
          palette[cell.level] ?? palette[0], cell === hover ? 0.35 : 0, cell);
      }
      polys = nextPolys;

      // Month labels along the front edge
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.55)";
      for (const m of months) {
        const [lx, ly] = toScreen(m.gx, -4.6, -0.15);
        ctx.fillText(m.label, lx, ly);
      }

      // Hover hit test (nearest faces were drawn last)
      if (pointer && !drag && pointerMoved) {
        pointerMoved = false;
        let hit: Cell | null = null;
        for (let i = polys.length - 1; i >= 0; i--) {
          if (inPoly(pointer.x, pointer.y, polys[i].pts)) {
            hit = polys[i].cell;
            break;
          }
        }
        hover = hit;
        setTip(hit ? { x: pointer.x, y: pointer.y, day: hit } : null);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [cells, weeks, months]);

  const palette = isDark ? PALETTES.dark : PALETTES.light;
  const muted = isDark ? "text-gray-400" : "text-gray-600";

  return (
    <div className="w-full">
      <div ref={wrapRef} className="relative w-full select-none">
        {days ? (
          <canvas
            ref={canvasRef}
            className="block w-full"
            style={{ cursor: "grab", touchAction: "pan-y" }}
            aria-label={`3D GitHub contribution graph: ${total} contributions in the last year`}
            role="img"
          />
        ) : (
          <div className="h-[260px] w-full flex items-center justify-center">
            <span className={`font-mono text-xs ${muted}`}>loading contributions…</span>
          </div>
        )}
        {tip && (
          <div
            className={`pointer-events-none absolute z-10 whitespace-nowrap rounded px-2 py-1 font-mono text-xs shadow ${
              isDark ? "bg-white text-black" : "bg-black text-white"
            }`}
            style={{ left: tip.x, top: tip.y - 14, transform: "translate(-50%, -100%)" }}
          >
            {tip.day.count === 0 ? "No" : tip.day.count} contribution
            {tip.day.count === 1 ? "" : "s"} on {formatDate(tip.day.date)}
          </div>
        )}
      </div>
      <div className={`mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs ${muted}`}>
        <span>
          {total.toLocaleString()} contributions in the last year
          <span className="hidden sm:inline"> · drag to rotate</span>
        </span>
        <span className="flex items-center gap-1">
          Less
          {palette.map((c) => (
            <span key={c} className="inline-block h-[10px] w-[10px] rounded-[2px]" style={{ background: c }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
