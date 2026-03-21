"use client";

import { useEffect, useMemo, useState } from "react";

const GAME_WORD = "kelime";
const DEFINITION = "Türkçede sözcük anlamına gelen terim.";

export default function GameScreen() {
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [status, setStatus] = useState("Oyuna hazır!");

  const blanks = useMemo(() => Array.from({ length: GAME_WORD.length }).map(() => "_"), []);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) {
      setStatus("Lütfen bir yanıt girin.");
      return;
    }

    if (input.trim().toLowerCase() === GAME_WORD) {
      setScore((prev) => prev + 1);
      setStatus("Tebrikler! Doğru cevap.");
      setInput("");
      setTimeLeft(60);
    } else {
      setStatus("Maalesef yanlış. Tekrar deneyin.");
      setInput("");
    }
  };

  return (
    <section id="game" className="mx-auto max-w-3xl px-6 py-16 md:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Oyun Ekranı</h2>
        <p className="mt-2 text-sm text-slate-600">Kelime tanımı: {DEFINITION}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="rounded-lg bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">Süre: {timeLeft}s</span>
          <span className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">Puan: {score}</span>
        </div>

        <div className="mt-6 text-slate-900">
          <p className="mb-2 font-semibold">Kelime uzunluğu:</p>
          <div className="flex gap-2 text-xl tracking-widest text-slate-700">
            {blanks.map((item, index) => (
              <span key={`${item}-${index}`} className="inline-block h-10 w-10 rounded-md border border-slate-300 bg-slate-50 leading-10 text-center">
                {item}
              </span>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4 md:flex-row md:items-end">
          <label className="w-full md:w-auto md:flex-1">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Cevabınız</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Kelimeyi buraya yazın"
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 md:w-36"
          >
            Gönder
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">{status}</p>
      </div>
    </section>
  );
}
