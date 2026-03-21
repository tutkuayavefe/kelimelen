import Navbar from "@/src/components/Navbar";
import Hero from "@/src/components/Hero";
import GameScreen from "@/src/components/GameScreen";
import Footer from "@/src/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main>
        <Hero />

        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-16 md:px-8">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Oyun nasıl oynanır?</h2>
          <p className="mt-3 max-w-3xl text-slate-600">
            14 sorudan oluşan bir oyun. Her soru için ipucu verilir ve kelimeyi tahmin etmeniz gerekir. Joker ile harf açabilir, puanınızı koruyun. Toplam 4 dakikanız var!
          </p>
        </section>

        <GameScreen />
      </main>

      <Footer />
    </div>
  );
}