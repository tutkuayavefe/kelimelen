"use client";

import { useEffect, useState } from "react";
import { questions, Question } from "../data/questions";

const TOTAL_TIME = 240; // 4 minutes in seconds

export default function GameScreen() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [currentScore, setCurrentScore] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("Oyuna hazır!");

  const currentQuestion: Question = questions[currentQuestionIndex];

  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    setRevealed(new Array(currentQuestion.letterCount).fill(false));
    setCurrentScore(currentQuestion.baseScore);
    setInput("");
    setStatus("Yeni soru!");
  }, [currentQuestionIndex, currentQuestion]);

  // Timer effect
  useEffect(() => {
    if (isPaused || gameOver || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          setStatus("Süre doldu!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, gameOver, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleJoker = () => {
    const unrevealedIndices = revealed
      .map((rev, idx) => (!rev ? idx : -1))
      .filter((idx) => idx !== -1);

    if (unrevealedIndices.length === 0) return;

    const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
    setRevealed((prev) => {
      const newRevealed = [...prev];
      newRevealed[randomIndex] = true;
      return newRevealed;
    });
    setCurrentScore((prev) => Math.max(0, prev - 100));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) {
      setStatus("Lütfen bir yanıt girin.");
      return;
    }

    if (input.trim().toLowerCase() === currentQuestion.answer.toLowerCase()) {
      setTotalScore((prev) => prev + currentScore);
      setStatus("Tebrikler! Doğru cevap.");
    } else {
      setStatus("Maalesef yanlış.");
    }

    // Move to next question
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setGameOver(true);
      setStatus("Oyun bitti!");
    }
  };

  const togglePause = () => {
    setIsPaused((prev) => !prev);
  };

  const hasUnrevealed = revealed.some((rev) => !rev);

  return (
    <section id="game" className="mx-auto max-w-4xl px-6 py-16 md:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Kelime Oyunu</h2>
        <p className="mt-2 text-sm text-slate-600">
          Soru {currentQuestionIndex + 1} / {questions.length}: {currentQuestion.clue}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="rounded-lg bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            Süre: {formatTime(timeLeft)}
          </span>
          <span className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
            Toplam Puan: {totalScore}
          </span>
          <span className="rounded-lg bg-yellow-100 px-4 py-2 text-sm font-semibold text-yellow-700">
            Soru Puanı: {currentScore}
          </span>
        </div>

        <div className="mt-6 text-slate-900">
          <p className="mb-2 font-semibold">Kelime:</p>
          <div className="flex gap-2 text-xl tracking-widest text-slate-700">
            {revealed.map((rev, index) => (
              <span
                key={index}
                className="inline-block h-10 w-10 rounded-md border border-slate-300 bg-slate-50 leading-10 text-center"
              >
                {rev ? currentQuestion.answer[index] : "_"}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-4">
          <button
            onClick={handleJoker}
            disabled={!hasUnrevealed || gameOver}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            Joker (Harf Aç)
          </button>
          <button
            onClick={togglePause}
            disabled={gameOver}
            className="rounded-lg bg-gray-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:opacity-50"
          >
            {isPaused ? "Devam Et" : "Duraklat"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4 md:flex-row md:items-end">
          <label className="w-full md:w-auto md:flex-1">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Cevabınız</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Kelimeyi yazın"
              disabled={gameOver}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
            />
          </label>

          <button
            type="submit"
            disabled={gameOver}
            className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50 md:w-36"
          >
            Gönder
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">{status}</p>
        {gameOver && (
          <p className="mt-2 text-lg font-semibold text-slate-900">
            Final Skor: {totalScore}
          </p>
        )}
      </div>
    </section>
  );
}
