export interface Skill {
  name: string;
  logo: string;
  /** Black logo: inverted in dark mode so it stays visible. */
  mono?: boolean;
}

export const skillGroups: { title: string; skills: Skill[] }[] = [
  {
    title: "Languages",
    skills: [
      { name: "JavaScript", logo: "/logos/javascript-logo-svgrepo-com.svg" },
      { name: "TypeScript", logo: "/logos/typescript-svgrepo-com.svg" },
      { name: "Rust", logo: "/logos/rust-svgrepo-com.svg" },
    ],
  },
  {
    title: "Frontend",
    skills: [
      { name: "React", logo: "/logos/react-svgrepo-com.svg" },
      { name: "Next.js", logo: "/logos/nextjs-fill-svgrepo-com.svg", mono: true },
      { name: "Tailwind CSS", logo: "/logos/tailwindcss-icon-svgrepo-com.svg" },
      { name: "Three.js", logo: "/logos/threedotjs.svg", mono: true },
      { name: "Vite", logo: "/logos/vite-svgrepo-com.svg" },
    ],
  },
  {
    title: "Mobile",
    skills: [
      { name: "React Native", logo: "/logos/react-svgrepo-com.svg" },
      { name: "Expo", logo: "/logos/expo-svgrepo-com.svg", mono: true },
    ],
  },
  {
    title: "Backend & Data",
    skills: [
      { name: "Node.js", logo: "/logos/nodejs-icon-svgrepo-com.svg" },
      { name: "Express.js", logo: "/logos/icons8-express-js.svg", mono: true },
      { name: "PostgreSQL", logo: "/logos/postgresql-svgrepo-com.svg" },
      { name: "Prisma", logo: "/logos/prisma-svgrepo-com.svg", mono: true },
      { name: "MongoDB", logo: "/logos/mongo-svgrepo-com.svg" },
      { name: "Redis", logo: "/logos/redis.svg" },
      { name: "Supabase", logo: "/logos/supabase.svg" },
      { name: "Firebase", logo: "/logos/firebase-svgrepo-com.svg" },
    ],
  },
  {
    title: "DevOps & Tools",
    skills: [
      { name: "Docker", logo: "/logos/docker-svgrepo-com.svg" },
      { name: "Traefik", logo: "/logos/traefikproxy.svg" },
      { name: "MinIO", logo: "/logos/minio.svg" },
      { name: "Linux / VPS", logo: "/logos/linux.svg" },
      { name: "Git", logo: "/logos/git-svgrepo-com.svg" },
      { name: "Postman", logo: "/logos/postman-icon-svgrepo-com.svg" },
      { name: "Vercel", logo: "/logos/vercel-fill-svgrepo-com.svg", mono: true },
      { name: "Netlify", logo: "/logos/netlify-svgrepo-com.svg" },
    ],
  },
];

/** Logos for tech names used in project stacks (falls back to skills). */
const extraLogos: Skill[] = [
  { name: "Express", logo: "/logos/icons8-express-js.svg", mono: true },
  { name: "Socket.io", logo: "/logos/socketdotio.svg", mono: true },
  { name: "EJS", logo: "/logos/ejs.svg" },
  { name: "npm", logo: "/logos/npm.svg" },
  { name: "Turborepo", logo: "/logos/turborepo.svg" },
  { name: "MapLibre", logo: "/logos/maplibre.svg" },
  { name: "GSAP", logo: "/logos/gsap.svg" },
  { name: "MDX", logo: "/logos/mdx.svg", mono: true },
];

const logoIndex = new Map<string, Skill>(
  [...skillGroups.flatMap((g) => g.skills), ...extraLogos].map((s) => [
    s.name.toLowerCase(),
    s,
  ])
);

export function getTechLogo(name: string): Skill | undefined {
  return logoIndex.get(name.toLowerCase());
}
