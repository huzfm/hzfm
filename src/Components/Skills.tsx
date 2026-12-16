"use client";
import Image from "next/image";
import { skillGroups } from "../Data/skills";
import { useTheme } from "@/contexts/ThemeContext";

export default function Skills() {
  const { isDark } = useTheme();

  return (
    <section className="mb-12">
      <h2
        className={`text-xl mb-4 font-dotz ${
          isDark ? "text-white" : "text-black"
        }`}
      >
        Skills
      </h2>
      <div className="space-y-4">
        {skillGroups.map((group) => (
          <div key={group.title}>
            <h3
              className={`text-xs uppercase tracking-wider mb-2 ${
                isDark ? "text-gray-500" : "text-gray-500"
              }`}
            >
              {group.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <span
                  key={skill.name}
                  className={`keycap inline-flex items-center gap-2 px-3 py-1 rounded text-sm border select-none ${
                    isDark
                      ? "bg-gray-800 text-gray-300 border-gray-700 [--key-edge:#4b5563]"
                      : "bg-gray-100 text-gray-900 border-gray-300 [--key-edge:#cbd5e1]"
                  }`}
                >
                  <Image
                    src={skill.logo}
                    alt=""
                    className={`h-4 w-4 ${skill.mono && isDark ? "invert" : ""}`}
                    width={16}
                    height={16}
                  />
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
