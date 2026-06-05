"use client";

import { useEffect, useRef, useState } from "react";
import { generateQuestions, Question } from "../data/questions";
import { normalizeAnswer } from "../lib/normalizeAnswer";
import { generateGameCode, hasValidChars, isValidGameCode } from "../lib/seededRandom";

const TOTAL_TIME = 240;
const ANSWER_TIME = 20;

export default function GameScreen() {
  const [gameStarted, setGameStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [currentScore, setCurrentScore] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");
  const [feedbackType, setFeedbackType] = useState<"correct" | "wrong" | "">("");
  const [answerTimeLeft, setAnswerTimeLeft] = useState(ANSWER_TIME);
  const [attemptsList, setAttemptsList] = useState<string[]>([]);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [gameQuestions, setGameQuestions] = useState<Question[]>(() => generateQuestions());
  const [activeGameCode, setActiveGameCode] = useState<string>("");
  const [challengeInput, setChallengeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [pendingCode, setPendingCode] = useState<string>(() => generateGameCode());
  const [codeCopied, setCodeCopied] = useState(false);

  const answerCountRef = useRef(0);
  const showCorrectAnswerRef = useRef(false);
  const mainTimerExpiredRef = useRef(false);

  const currentQuestion: Question = gameQuestions[currentQuestionIndex];

  useEffect(() => {
    showCorrectAnswerRef.current = showCorrectAnswer;
  }, [showCorrectAnswer]);

  useEffect(() => {
    if (!gameStarted) return;
    setRevealed(currentQuestion.answer.split("").map((c) => c === " "));
    setCurrentScore(currentQuestion.baseScore);
    setInput("");
    setStatus("");
    setFeedbackType("");
    setAttemptsList([]);
    setShowCorrectAnswer(false);
    setIsPaused(false);
    setAnswerTimeLeft(ANSWER_TIME);
    answerCountRef.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, gameStarted]);

  useEffect(() => {
    if (!gameStarted || isPaused || gameOver || timeLeft <= 0 || showCorrectAnswer) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStarted, isPaused, gameOver, timeLeft, showCorrectAnswer]);

  // Bug 3: When main timer expires, enter 20s answer window instead of ending game immediately
  useEffect(() => {
    if (timeLeft !== 0 || !gameStarted || gameOver || isPaused || showCorrectAnswer) return;
    mainTimerExpiredRef.current = true;
    setIsPaused(true);
    setAnswerTimeLeft(ANSWER_TIME);
    answerCountRef.current = 0;
  }, [timeLeft, gameStarted, gameOver, isPaused, showCorrectAnswer]);

  useEffect(() => {
    if (!isPaused || !gameStarted || showCorrectAnswer || gameOver) {
      answerCountRef.current = 0;
      return;
    }
    const timer = setInterval(() => {
      answerCountRef.current += 1;
      const elapsed = answerCountRef.current;
      setAnswerTimeLeft(Math.max(0, ANSWER_TIME - elapsed));
      if (elapsed >= ANSWER_TIME && !showCorrectAnswerRef.current) {
        setTotalScore((prev) => prev - currentScore);
        setShowCorrectAnswer(true);
        setFeedbackType("wrong");
        setStatus(`Süre bitti! Doğru cevap: ${currentQuestion.answer}`);
        answerCountRef.current = 0;
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, gameStarted, showCorrectAnswer, gameOver, currentScore, currentQuestion, gameQuestions]);

  const enterAnswerMode = () => {
    if (isPaused || showCorrectAnswer || gameOver || !gameStarted) return;
    setIsPaused(true);
    setAnswerTimeLeft(ANSWER_TIME);
    answerCountRef.current = 0;
  };

  const handleStartGame = (code: string) => {
    const newQuestions = generateQuestions(code);
    setActiveGameCode(code);
    setChallengeInput("");
    setGameQuestions(newQuestions);
    setGameStarted(true);
    setGameOver(false);
    setTimeLeft(TOTAL_TIME);
    setTotalScore(0);
    setCurrentQuestionIndex(0);
    setRevealed(newQuestions[0].answer.split("").map((c) => c === " "));
    setCurrentScore(newQuestions[0].baseScore);
    setAttemptsList([]);
    setInput("");
    setStatus("");
    setFeedbackType("");
    setShowCorrectAnswer(false);
    setIsPaused(false);
    setAnswerTimeLeft(ANSWER_TIME);
    answerCountRef.current = 0;
    mainTimerExpiredRef.current = false;
    setCodeCopied(false);
  };

  const handleJoker = () => {
    const unrevealedIndices = revealed
      .map((rev, idx) => (!rev ? idx : -1))
      .filter((idx) => idx !== -1);
    if (unrevealedIndices.length === 0) return;
    const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
    const newRevealed = [...revealed];
    newRevealed[randomIndex] = true;
    setRevealed(newRevealed);
    setCurrentScore((prev) => prev - 100);
    if (newRevealed.every((r) => r)) {
      setIsPaused(true);
      setShowCorrectAnswer(true);
      setStatus("Tüm harfler açıldı!");
      setFeedbackType("");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim() || showCorrectAnswer) return;
    const answer = normalizeAnswer(input.trim());
    setAttemptsList((prev) => [...prev, answer]);
    setInput("");
    const isCorrect = answer === normalizeAnswer(currentQuestion.answer);
    if (isCorrect) {
      setTotalScore((prev) => prev + currentScore);
      setFeedbackType("correct");
      setStatus("Doğru! Harika!");
      setShowCorrectAnswer(true);
    } else {
      setFeedbackType("wrong");
      setStatus("Yanlış, tekrar dene.");
    }
  };

  const togglePause = () => {
    if (gameOver) return;
    if (showCorrectAnswer) {
      if (mainTimerExpiredRef.current) {
        mainTimerExpiredRef.current = false;
        setGameOver(true);
        return;
      }
      setCurrentQuestionIndex((prev) => {
        if (prev >= gameQuestions.length - 1) { setGameOver(true); return prev; }
        return prev + 1;
      });
      return;
    }
    if (!isPaused) enterAnswerMode();
  };

  const handleGoToStart = () => {
    setPendingCode(generateGameCode());
    setCodeCopied(false);
    setGameStarted(false);
    setGameOver(false);
    setTotalScore(0);
    setTimeLeft(TOTAL_TIME);
    setCurrentQuestionIndex(0);
    setInput("");
    setStatus("");
    setFeedbackType("");
    setShowCorrectAnswer(false);
    setIsPaused(false);
    setAnswerTimeLeft(ANSWER_TIME);
    answerCountRef.current = 0;
    mainTimerExpiredRef.current = false;
    setAttemptsList([]);
    setActiveGameCode("");
    setChallengeInput("");
    setCodeError("");
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(pendingCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } catch {
      // clipboard API unavailable
    }
  };

  const hasUnrevealed = revealed.some((rev) => !rev);
  const canUseJoker = !isPaused && !gameOver && !showCorrectAnswer && hasUnrevealed;

  // ── START SCREEN ────────────────────────────────────────────────────────────
  if (!gameStarted) {
    return (
      <section className="flex min-h-[calc(100vh-120px)] items-center justify-center px-4 py-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md sm:p-8">

            {/* Title */}
            <div className="text-center">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Kelime Oyunu
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                İpucundan kelimeyi tahmin et, puan topla
              </p>
            </div>

            {/* Rule chips */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                14 soru
              </span>
              <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                4 dakika
              </span>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                Joker → harf aç (−100p)
              </span>
              <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                Duraklat → 20s cevap süresi
              </span>
            </div>

            {/* Game code */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                Oyun Kodun
              </p>
              <div className="flex items-center justify-center gap-3">
                <span
                  aria-label="Oyun kodu"
                  className="font-mono text-3xl font-bold tracking-widest text-indigo-600"
                >
                  {pendingCode}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={handleCopyCode}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    {codeCopied ? "Kopyalandı ✓" : "Kopyala"}
                  </button>
                  <button
                    onClick={() => { setPendingCode(generateGameCode()); setCodeCopied(false); }}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    Yenile
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Aynı kodu kullanarak arkadaşlarınla yarış
              </p>
            </div>

            {/* Start button */}
            <button
              onClick={() => handleStartGame(pendingCode)}
              className="mt-4 w-full rounded-xl bg-indigo-600 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-indigo-700 active:scale-95"
            >
              Oyunu Başlat
            </button>

            {/* Challenge input */}
            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="mb-2 text-center text-xs font-semibold text-slate-500">
                Arkadaşının kodu var mı?
              </p>
              <div className="flex gap-2">
                <input
                  value={challengeInput}
                  onChange={(e) => {
                    setChallengeInput(e.target.value.toUpperCase().trim());
                    setCodeError("");
                  }}
                  placeholder="A7X2K"
                  maxLength={5}
                  className={`flex-1 rounded-xl border px-4 py-2 text-center font-mono text-lg font-bold uppercase tracking-widest text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-200 ${
                    codeError ? "border-red-400" : "border-slate-300 focus:border-indigo-400"
                  }`}
                />
                <button
                  onClick={() => {
                    if (!hasValidChars(challengeInput)) {
                      setCodeError("Geçersiz karakter içeriyor. (0, O, 1, I, L kullanılamaz)");
                      return;
                    }
                    if (!isValidGameCode(challengeInput)) {
                      setCodeError("Oyun kodu bulunamadı. Arkadaşından doğru kodu al.");
                      return;
                    }
                    handleStartGame(challengeInput);
                  }}
                  disabled={challengeInput.length !== 5}
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-40"
                >
                  Oyna
                </button>
              </div>
              {codeError && (
                <p role="alert" className="mt-2 text-center text-xs text-red-600">
                  {codeError}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ── GAME SCREEN ─────────────────────────────────────────────────────────────
  return (
    <section className="mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
      {/* Stats bar */}
      <div className="mb-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">
            Soru {currentQuestionIndex + 1}/{gameQuestions.length}
          </span>
          {activeGameCode && (
            <span className="font-mono text-xs text-slate-300">{activeGameCode}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <StatBadge
            label="Süre"
            value={formatTime(timeLeft)}
            variant={timeLeft <= 30 ? "danger" : "default"}
          />
          <StatBadge
            label="Puan"
            value={String(totalScore)}
            variant={totalScore < 0 ? "danger" : "success"}
          />
          <StatBadge
            label="Soru"
            value={String(currentScore)}
            variant="yellow"
          />
          {isPaused && !showCorrectAnswer && (
            <StatBadge
              label="Cevap"
              value={`${answerTimeLeft}s`}
              variant={answerTimeLeft <= 5 ? "danger" : "orange"}
            />
          )}
        </div>
      </div>

      {/* Main card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Clue */}
        <div className="border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
            {currentQuestion.clue}
          </p>
        </div>

        {/* Hex letter grid */}
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap gap-2">
            {currentQuestion.answer.split("").map((char, index) => {
              if (char === " ") {
                return (
                  <div key={index} className="flex items-center self-center" aria-label="boşluk">
                    <div className="h-1 w-4 rounded bg-slate-300" />
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  style={{
                    clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                    width: "44px",
                    height: "50px",
                  }}
                  className={`flex items-center justify-center text-sm font-bold transition-colors duration-300 sm:text-base ${
                    revealed[index]
                      ? "bg-indigo-600 text-white"
                      : showCorrectAnswer
                        ? feedbackType === "correct"
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-500 text-white"
                        : "bg-slate-100 text-slate-300"
                  }`}
                >
                  {(revealed[index] || showCorrectAnswer) ? char.toLocaleUpperCase("tr-TR") : ""}
                </div>
              );
            })}
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-slate-100 px-4 py-4 sm:px-6">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Kelimeyi yaz..."
              disabled={gameOver || showCorrectAnswer}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-40"
            />
            <button
              type="submit"
              disabled={gameOver || showCorrectAnswer}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
            >
              Gönder
            </button>
          </form>

          {/* Wrong attempts */}
          {attemptsList.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {attemptsList.map((attempt, idx) => (
                <span
                  key={idx}
                  className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600"
                >
                  {attempt}
                </span>
              ))}
            </div>
          )}

          {/* Status message */}
          {status && (
            <div
              className={`mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                feedbackType === "correct"
                  ? "bg-green-50 text-green-700"
                  : feedbackType === "wrong"
                    ? "bg-red-50 text-red-700"
                    : "bg-slate-50 text-slate-600"
              }`}
            >
              {status}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 border-t border-slate-100 px-4 py-4 sm:px-6">
          <button
            onClick={handleJoker}
            disabled={!canUseJoker}
            className="flex-1 rounded-xl border border-orange-200 bg-orange-50 py-3 text-sm font-semibold text-orange-700 transition hover:bg-orange-100 disabled:opacity-40"
          >
            Joker (−100p)
          </button>
          <button
            onClick={togglePause}
            disabled={gameOver || (isPaused && !showCorrectAnswer)}
            className={`flex-1 rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-40 ${
              showCorrectAnswer
                ? "bg-indigo-600 hover:bg-indigo-700"
                : isPaused
                  ? "bg-slate-400"
                  : "bg-slate-600 hover:bg-slate-700"
            }`}
          >
            {showCorrectAnswer ? "Devam Et" : isPaused ? "Bekleniyor..." : "Duraklat"}
          </button>
        </div>
      </div>

      {/* Game over */}
      {gameOver && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:mt-6 sm:p-8">
          <p className="text-2xl font-extrabold text-slate-900">Oyun Bitti!</p>
          <p className="mt-1 text-sm text-slate-500">Final skoru</p>
          <p
            className={`mt-2 text-4xl font-extrabold sm:text-5xl ${
              totalScore < 0 ? "text-red-600" : "text-emerald-600"
            }`}
          >
            {totalScore}
          </p>
          {activeGameCode && (
            <div className="mt-4 inline-block rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
              <p className="text-[11px] uppercase tracking-widest text-slate-400">Oyun kodu</p>
              <p className="mt-1 font-mono text-xl font-bold tracking-widest text-indigo-600 sm:text-2xl">
                {activeGameCode}
              </p>
            </div>
          )}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
            <button
              onClick={() => handleStartGame(activeGameCode)}
              className="w-full rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 sm:w-auto"
            >
              Tekrar Oyna
            </button>
            <button
              onClick={handleGoToStart}
              className="w-full rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
            >
              Yeni Oyun
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function StatBadge({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: "default" | "danger" | "success" | "yellow" | "orange";
}) {
  const colors = {
    default: "bg-indigo-50 text-indigo-700",
    danger: "bg-red-100 text-red-700",
    success: "bg-emerald-50 text-emerald-700",
    yellow: "bg-yellow-50 text-yellow-700",
    orange: "bg-orange-50 text-orange-700",
  };
  return (
    <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${colors[variant]}`}>
      {label}: {value}
    </span>
  );
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
