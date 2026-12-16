"use client";
import Image from "next/image";
import { ExternalLink, Github, Sparkles } from "lucide-react";
import { getTechLogo } from "@/Data/skills";
import { useTheme } from "@/contexts/ThemeContext";
import type { Project } from "@/Data/project";
import Tilt from "@/Components/Tilt";

export default function ProjectCard({
  name,
  description,
  live,
  sourceCode,
  stack,
  highlights,
  image,
}: Project) {
  const { isDark } = useTheme();

  const iconClass = `p-1 rounded transition-colors hover:scale-110 text-gray-500 ${
    isDark ? "hover:text-blue-400" : "hover:text-blue-600"
  }`;

  return (
    <Tilt max={9} glare className="card-3d rounded-md">
    <div
      className={`
        group relative pb-4 transition-all duration-300 border-b
        ${
          isDark
            ? "border-gray-800 hover:border-gray-600"
            : "border-gray-300 hover:border-gray-400"
        }
      `}
    >
      {image && (
        <a href={live} target="_blank" rel="noopener noreferrer" className="card-shot block mb-3">
          <div
            className={`relative aspect-video overflow-hidden rounded-md border ${
              isDark ? "border-gray-800" : "border-gray-200"
            }`}
          >
            <Image
              src={image}
              alt={`${name} screenshot`}
              fill
              sizes="(min-width: 768px) 400px, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </a>
      )}

      {/* Name and links */}
      <div className="flex items-center justify-between mb-2 gap-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <h3
            className={`text-base font-medium transition-colors ${
              isDark
                ? "text-white group-hover:text-blue-300"
                : "text-gray-900 group-hover:text-blue-600"
            }`}
          >
            {name}
          </h3>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <a
            href={live}
            target="_blank"
            rel="noopener noreferrer"
            className={iconClass}
            title="Live Demo"
            aria-label={`${name} live site`}
          >
            <ExternalLink size={14} />
          </a>
          {sourceCode && (
            <a
              href={sourceCode}
              target="_blank"
              rel="noopener noreferrer"
              className={iconClass}
              title="Source Code"
              aria-label={`${name} source code`}
            >
              <Github size={14} />
            </a>
          )}
        </div>
      </div>

      {/* Description */}
      <p
        className={`text-sm leading-relaxed transition-colors ${
          isDark
            ? "text-gray-400 group-hover:text-gray-300"
            : "text-gray-600 group-hover:text-gray-700"
        }`}
      >
        {description}
      </p>

      {/* Highlights */}
      {highlights && highlights.length > 0 && (
        <ul
          className={`mt-2 space-y-1 text-xs leading-relaxed ${
            isDark ? "text-gray-400" : "text-gray-600"
          }`}
        >
          {highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span className="text-gray-500">›</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Stack */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {stack.map((tech) => {
          const logo = getTechLogo(tech);
          return (
            <span
              key={tech}
              className={`inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full border ${
                isDark
                  ? "border-gray-700 text-gray-300"
                  : "border-gray-300 text-gray-700"
              }`}
            >
              {logo ? (
                <Image
                  src={logo.logo}
                  alt=""
                  width={12}
                  height={12}
                  className={`h-3 w-3 ${logo.mono && isDark ? "invert" : ""}`}
                />
              ) : (
                <Sparkles size={12} className="text-gray-500" />
              )}
              {tech}
            </span>
          );
        })}
      </div>
    </div>
    </Tilt>
  );
}
