"use client";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { Activity } from "react-github-calendar";
import { useTheme } from "@/contexts/ThemeContext";
import GithubGraph3D from "@/Components/Github-Graph-3D";

const GitHubCalendar = dynamic(() => import("react-github-calendar"), {
  ssr: false,
  loading: () => <div className="h-[159px] w-full" />,
});

const USERNAME = "huzfm";

function GithubGraph() {
  const { isDark } = useTheme();
  const [mode, setMode] = useState<"3d" | "2d">("3d");
  const [totalCount, setTotalCount] = useState(0);

  const processContributions = useCallback((contributions: Activity[]) => {
    // Hack to calculate total count after rendering
    setTimeout(() => {
      const total = contributions
        .map((el) => el.count)
        .reduce((acc, curr) => acc + curr, 0);

      setTotalCount(total);
    }, 0);

    return contributions.slice(91, 365);
  }, []);

  // If the contributions API fails, fall back to the flat calendar
  const fallback = useCallback(() => setMode("2d"), []);

  return (
    <div>
      <div className="mb-2 flex justify-end gap-1 font-mono text-xs">
        {(["3d", "2d"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded px-2 py-0.5 uppercase transition-colors ${
              mode === m
                ? isDark
                  ? "bg-white text-black"
                  : "bg-black text-white"
                : isDark
                  ? "text-gray-400 hover:text-white"
                  : "text-gray-600 hover:text-black"
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      {mode === "3d" ? (
        <GithubGraph3D username={USERNAME} onError={fallback} />
      ) : (
        <GitHubCalendar
          username={USERNAME}
          transformData={processContributions}
          totalCount={totalCount}
        />
      )}
    </div>
  );
}

export default GithubGraph;
