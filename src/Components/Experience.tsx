"use client";
import { ExternalLink } from "lucide-react";
import { experience } from "@/Data/experience";
import { useTheme } from "@/contexts/ThemeContext";

export default function Experience() {
  const { isDark } = useTheme();

  return (
    <section className="mb-12">
      <h2
        className={`text-xl mb-6 font-dotz ${
          isDark ? "text-white" : "text-black"
        }`}
      >
        Experience
      </h2>
      <ol className="space-y-5">
        {experience.map((item) => (
          <li
            key={`${item.company}-${item.role}`}
            className={`group relative pl-5 border-l ${
              isDark ? "border-gray-800" : "border-gray-300"
            }`}
          >
            <span
              className={`timeline-dot absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${
                isDark ? "bg-gray-500" : "bg-gray-400"
              }`}
            />
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h3
                className={`text-base font-medium ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                {item.role}
                <span className="text-gray-500"> · </span>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 hover:underline ${
                      isDark ? "text-blue-300" : "text-blue-600"
                    }`}
                  >
                    {item.company}
                    <ExternalLink size={12} />
                  </a>
                ) : (
                  item.company
                )}
              </h3>
              <span className="text-xs font-mono text-gray-500">
                {item.period}
              </span>
            </div>
            <p
              className={`mt-1 text-sm leading-relaxed ${
                isDark ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {item.summary}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
