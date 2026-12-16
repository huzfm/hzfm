export interface Experience {
  role: string;
  company: string;
  url?: string;
  period: string;
  summary: string;
}

export const experience: Experience[] = [
  {
    role: "Software Engineer",
    company: "Claids",
    url: "https://claids.com",
    period: "2024 – Present",
    summary: "Building and shipping full-stack products for the team at Claids.",
  },
  {
    role: "Freelance Software Developer",
    company: "",
    period: "2021 – Present",
    summary:
      "CRMs and websites for travel, real estate and heating businesses: Azees Travels, Tripoday, Land Aim Reality, Pro Warm, The Heating Store and HeatLabs.",
  },
];
