import Navbar from "@/src/components/Navbar";
import GameScreen from "@/src/components/GameScreen";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <GameScreen />
      </main>
      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Kelime Oyunu
      </footer>
    </div>
  );
}
