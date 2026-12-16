import type { Metadata } from "next";
import { Inter, Doto } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"] });

const doto = Doto({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-dotz-bold",
});

const SITE_URL = "https://www.huzfm.tech";
const TITLE = "Huzaif Mushtaq (huzfm) · Software Engineer";
const DESCRIPTION =
  "huzfm: software engineer at Claids and freelance full-stack developer. I build CRMs, developer tools and 3D web experiences with Next.js, Node.js and PostgreSQL.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · huzfm" },
  description: DESCRIPTION,
  applicationName: "huzfm",
  authors: [{ name: "Huzaif Mushtaq", url: SITE_URL }],
  creator: "huzfm",
  keywords: [
    "huzfm",
    "Huzaif Mushtaq",
    "software engineer",
    "full-stack developer",
    "Next.js developer",
    "freelance developer",
    "Kashmir",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "huzfm",
    locale: "en_US",
    type: "profile",
    username: "huzfm",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    site: "@huzfm",
    creator: "@huzfm",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${doto.variable}`}>
        <ThemeProvider>
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
