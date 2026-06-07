import Navbar from "@/src/components/Navbar";
import GameScreen from "@/src/components/GameScreen";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <GameScreen />
      </main>
      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400 space-y-1.5">
        <p>© {new Date().getFullYear()} Kelime Oyunu · Bağımsız bir proje olup herhangi bir TV kanalı veya programıyla ilişkili değildir.</p>
        <p>
          Geri bildirim için:{" "}
          <a
            href="mailto:tutkuayavefe@gmail.com"
            className="underline hover:text-slate-600 transition"
          >
            tutkuayavefe@gmail.com
          </a>
        </p>
      </footer>
    </div>
  );
}
