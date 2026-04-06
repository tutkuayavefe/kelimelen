import Navbar from "@/src/components/Navbar";
import Hero from "@/src/components/Hero";
import HowItWorks from "@/src/components/HowItWorks";
import GameScreen from "@/src/components/GameScreen";
import Footer from "@/src/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main>
        <Hero />

        <HowItWorks />

        <GameScreen />
      </main>

      <Footer />
    </div>
  );
}