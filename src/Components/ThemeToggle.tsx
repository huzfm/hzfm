"use client";
import { useTheme } from "@/contexts/ThemeContext";
import { Sun, MoonStar } from "lucide-react";
import { flushSync } from "react-dom";
import type { MouseEvent } from "react";

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  // The new theme grows as a circle out of the toggle button until it covers
  // the page. Falls back to an instant switch where View Transitions are
  // unsupported or the visitor prefers reduced motion.
  const switchTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      toggleTheme();
      return;
    }

    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = document.startViewTransition(() => {
      flushSync(toggleTheme);
    });
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    });
  };

  return (
    <button
      onClick={switchTheme}
      className={`
        [perspective:200px] relative inline-flex h-7 w-7 items-center justify-center rounded-full bottom-3
        transition-all duration-300 ease-in-out
        ${
          isDark
            ? "bg-gray-800 hover:bg-gray-700 text-gray-400"
            : "bg-gray-200 hover:bg-gray-300 text-gray-800"
        }
        hover:scale-110 active:scale-95
        border-1 ${isDark ? "border-slate-100" : "border-gray-900"}
      `}
      aria-label="Toggle theme"
    >
      <div
        className="coin relative w-[18px] h-[18px] flex items-center justify-center"
        style={{ transform: `rotateY(${isDark ? 180 : 0}deg)` }}
      >
        <Sun size={18} className="coin-face absolute" />
        <MoonStar size={18} className="coin-face coin-back absolute" />
      </div>
    </button>
  );
};

export default ThemeToggle;
