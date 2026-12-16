"use client";
import { useTheme } from "@/contexts/ThemeContext";
import Hero from "@/Components/Hero";
import About from "@/Components/About";
import Experience from "@/Components/Experience";
import Projects from "@/Components/Projects";
import Skills from "@/Components/Skills";
import Footer from "@/Components/Footer";
import SocialBar from "@/Components/SocialBar";
import PointerDepth from "@/Components/PointerDepth";
import WaveBackground from "@/Components/WaveBackground";

export default function Home() {
  const { isDark } = useTheme();
   
  
  return (
    <div className="min-h-screen flex flex-col">
      <div
        className={`
  fixed inset-0 -z-10 w-full mobile-viewport-fix
  ${isDark ? "bg-black" : "bg-white"}
`}
      >
        <WaveBackground isDark={isDark} />
      </div>
      <div
        className={`relative flex-1 font-caprasimo p-4 md:p-8 max-w-4xl mx-auto w-full pb-24 ${
          isDark ? "text-white" : "text-black"
        }`}
      >
        <PointerDepth />
        <Hero />

        <About />

        <Experience />

        <Projects />

        <Skills />

        <Footer />
        
        <SocialBar />
      </div>


    </div>
  );
}
