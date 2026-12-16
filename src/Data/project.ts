export type ProjectTag = "personal" | "freelance";

export interface Project {
  id: string;
  name: string;
  description: string;
  live: string;
  /** Leave out for private/client repos; the GitHub icon is hidden then. */
  sourceCode?: string;
  tag: ProjectTag;
  stack: string[];
  highlights?: string[];
  /** Path under /public, e.g. "/projects/blockly.png". */
  image?: string;
}

export const projects: Project[] = [
  {
    id: "2",
    name: "Skill Connect",
    description:
      "A platform that connects service providers with clients, making it simple to find and offer services.",
    live: "https://skillconnectnext.vercel.app",
    sourceCode: "https://github.com/huzfm/skill-connect",
    tag: "personal",
    stack: ["Next.js", "Express", "MongoDB", "Socket.io"],
    highlights: [
      "Real-time messaging between clients and providers over Socket.io",
      "JWT + cookie based auth on an Express API",
    ],
  },
  {
    id: "3",
    name: "Devark",
    description:
      "A CLI that scaffolds ready-to-use backend features like OAuth, OTP services, payments and file uploads, without the boilerplate.",
    live: "https://devarkk.vercel.app/",
    sourceCode: "https://github.com/huzfm/devark",
    tag: "personal",
    stack: ["Node.js", "JavaScript", "EJS", "npm"],
    highlights: [
      "Interactive prompts generate feature code from EJS templates",
      "Published on npm with CI and docs site",
    ],
  },
  {
    id: "4",
    name: "KeyBox",
    description:
      "A license key manager that generates, validates and revokes access to your software.",
    live: "https://keyboxx.vercel.app/",
    sourceCode: "https://github.com/huzfm/keybox",
    tag: "personal",
    stack: ["Next.js", "Express", "MongoDB", "Redis", "Turborepo"],
    highlights: [
      "Turborepo monorepo: dashboard, API server and client SDK",
      "Machine-bound keys, rate limiting and Google OAuth",
    ],
  },
  {
    id: "5",
    name: "Donna AI",
    description:
      "Your personal AI assistant. Upload documents, ask questions and manage emails in one workspace that understands your files.",
    live: "https://thedonna.vercel.app/",
    sourceCode: "https://github.com/huzfm/Donna",
    tag: "personal",
    stack: ["Next.js", "Supabase", "OpenAI", "Groq"],
    highlights: [
      "Chat over PDF, Word and Excel files",
      "Reads email over IMAP; payments via Dodo Payments",
    ],
  },
  {
    id: "11",
    name: "Blockly",
    description:
      "A plot feasibility tool for Bengaluru and Bangkok. Draw a plot on the map and see what you can build: zoning rules, FAR checks, buildable envelope and concept massing in 3D.",
    live: "https://blockly.huzfm.tech/",
    sourceCode: "https://github.com/huzfm/Blockly",
    tag: "personal",
    stack: ["Next.js", "TypeScript", "MapLibre", "Three.js"],
    highlights: [
      "Draw plots on a map and get the buildable envelope in 3D",
      "Zoning rules encoded from Bengaluru's RMP-2015",
    ],
  },
  {
    id: "6",
    name: "Azees Travel CRM",
    description:
      "A CRM built for a travel agency: lead management, bookings, itinerary generation and more.",
    live: "https://flow.azeestravels.com",
    tag: "freelance",
    stack: ["Next.js", "Express", "PostgreSQL", "Prisma", "Docker"],
    highlights: [
      "Itinerary builder with PDF quote export",
      "Lead pipeline with Excel/CSV import and dashboards",
    ],
  },
  {
    id: "7",
    name: "Land Aim Reality",
    description:
      "Real estate listings platform with full auth and property management.",
    live: "https://landaimreality.in",
    tag: "freelance",
    stack: ["Next.js", "Express", "MongoDB", "MinIO", "Docker", "Traefik"],
    highlights: [
      "Self-hosted on a VPS with Docker and Traefik",
      "MinIO object storage with image compression",
    ],
  },
  {
    id: "8",
    name: "Pro Warm",
    description:
      "Marketing site for an underfloor heating brand, with SSR product pages and custom scroll animations.",
    live: "https://prowarm.vercel.app",
    tag: "freelance",
    stack: ["Next.js", "Three.js", "GSAP", "MDX"],
    highlights: [
      "3D product scenes and GSAP scroll animations",
      "MDX-driven product and content pages",
    ],
  },
  {
    id: "9",
    name: "The Heating Store",
    description:
      "Site for an underfloor heating company, presenting energy-efficient heating for homes and commercial spaces.",
    live: "https://theheatingstore.in",
    tag: "freelance",
    stack: ["Next.js", "Three.js", "GSAP"],
    highlights: [
      "3D scenes with post-processing effects",
      "Smooth scrolling and animated sections",
    ],
  },
  {
    id: "10",
    name: "Tripoday Tours and Travels",
    description:
      "A CRM for travel agency operations: hotels, vehicles, destinations, itineraries, billing and receipts.",
    live: "http://crm.tripday.com",
    tag: "freelance",
    stack: ["Next.js", "Express", "PostgreSQL", "Prisma", "Docker"],
    highlights: [
      "Automatic lead assignment and follow-ups",
      "WhatsApp integration and PDF billing/receipts",
    ],
  },
  {
    id: "12",
    name: "HeatLabs",
    description:
      "Site for HeatLabs, an electric underfloor heating (electric hamam) installer with offices across Kashmir.",
    live: "https://heatlabs.in",
    tag: "freelance",
    stack: ["Next.js", "Three.js", "GSAP", "Docker"],
    highlights: [
      "3D scenes with React Three Fiber and post-processing",
      "SEO-focused pages for local search",
    ],
  },
];
