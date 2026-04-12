"use client";

import { useEffect, useRef, useState } from "react";
import { generateQuestions, Question } from "../data/questions";
import { normalizeAnswer } from "../lib/normalizeAnswer";
import { generateGameCode, hasValidChars, isValidGameCode } from "../lib/seededRandom";

const TOTAL_TIME = 240; // 4 minutes in seconds
const MAX_ATTEMPTS = 3;
const PAUSE_TIMEOUT = 15; // 15 seconds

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
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [attemptsList, setAttemptsList] = useState<string[]>([]);
  const pausedSecondsRef = useRef(0);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [gameQuestions, setGameQuestions] = useState<Question[]>(() => generateQuestions());
  // Yarışma sistemi
  const [activeGameCode, setActiveGameCode] = useState<string>("");
  const [challengeInput, setChallengeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [pendingCode, setPendingCode] = useState<string>(() => generateGameCode());
  const [codeCopied, setCodeCopied] = useState(false);

  const currentQuestion: Question = gameQuestions[currentQuestionIndex];

  // Initialize revealed and currentScore when question changes
  useEffect(() => {
    if (!gameStarted) return;
    setRevealed(currentQuestion.answer.split('').map((c) => c === ' '));
    setCurrentScore(currentQuestion.baseScore);
    setInput("");
    setStatus("");
    setFeedbackType("");
    setAttemptsLeft(MAX_ATTEMPTS);
    setAttemptsList([]);
    pausedSecondsRef.current = 0;
    setShowCorrectAnswer(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, gameStarted]);

  // Timer effect
  useEffect(() => {
    if (!gameStarted || isPaused || gameOver || timeLeft <= 0 || showCorrectAnswer) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, isPaused, gameOver, timeLeft, showCorrectAnswer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Pause timeout effect - if paused for 15 seconds, lose an attempt
  useEffect(() => {
    if (!isPaused || !gameStarted || showCorrectAnswer) {
      pausedSecondsRef.current = 0;
      return;
    }

    const timer = setInterval(() => {
      pausedSecondsRef.current += 1;
      const newSeconds = pausedSecondsRef.current;

      if (newSeconds >= PAUSE_TIMEOUT) {
        // Lose an attempt
        if (attemptsLeft > 1) {
          setAttemptsLeft((prev) => prev - 1);
          setStatus("⏱ 15 saniye geçti! 1 hak kaybettiniz.");
          setFeedbackType("wrong");
          pausedSecondsRef.current = 0;
        } else if (attemptsLeft === 1) {
          // Last attempt, show correct answer
          setAttemptsLeft(0);
          setShowCorrectAnswer(true);
          setStatus(`Haklarınız bitti! Doğru cevap: ${currentQuestion.answer}`);
          setFeedbackType("wrong");
          setTotalScore((prev) => prev - currentQuestion.baseScore);
          setTimeout(() => {
            if (currentQuestionIndex < gameQuestions.length - 1) {
              setCurrentQuestionIndex((prev) => prev + 1);
            } else {
              setGameOver(true);
            }
          }, 3000);
          pausedSecondsRef.current = 0;
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, attemptsLeft, gameStarted, showCorrectAnswer, currentQuestion, currentQuestionIndex]);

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
    // Explicitly reset per-question state in case currentQuestionIndex doesn't change
    setRevealed(newQuestions[0].answer.split('').map((c) => c === ' '));
    setCurrentScore(newQuestions[0].baseScore);
    setAttemptsLeft(MAX_ATTEMPTS);
    setAttemptsList([]);
    setInput("");
    setStatus("");
    setFeedbackType("");
    setShowCorrectAnswer(false);
    setIsPaused(false);
    pausedSecondsRef.current = 0;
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
    setTotalScore((prev) => prev - 100);

    if (newRevealed.every((r) => r)) {
      setIsPaused(true);
      setShowCorrectAnswer(true);
      setStatus("Tüm harfler açıldı!");
      setFeedbackType("");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) {
      setStatus("Lütfen bir yanıt girin.");
      return;
    }

    const answer = normalizeAnswer(input.trim());
    setAttemptsList((prev) => [...prev, answer]);

    const isCorrect = answer === normalizeAnswer(currentQuestion.answer);

    if (isCorrect) {
      setTotalScore((prev) => prev + currentScore);
      setFeedbackType("correct");
      setStatus("✓ Doğru! Harika!");
      setShowCorrectAnswer(true);
      setIsPaused(true);
      pausedSecondsRef.current = 0;
    } else {
      if (attemptsLeft > 1) {
        setAttemptsLeft((prev) => prev - 1);
        setFeedbackType("wrong");
        setStatus(`✗ Yanlış! ${attemptsLeft - 1} hak kaldı.`);
        setInput("");
        pausedSecondsRef.current = 0;
      } else {
        // Last attempt failed
        setAttemptsLeft(0);
        setShowCorrectAnswer(true);
        setIsPaused(true);
        setFeedbackType("wrong");
        setStatus(`Haklarınız bitti! Doğru cevap: ${currentQuestion.answer}`);
        setTotalScore((prev) => prev - currentQuestion.baseScore);
      }
    }
  };

  const togglePause = () => {
    if (isPaused && showCorrectAnswer) {
      // When resuming after showing correct answer, move to next question
      if (currentQuestionIndex < gameQuestions.length - 1) {
        const nextIndex = currentQuestionIndex + 1;
        const nextQuestion = gameQuestions[nextIndex];
        setCurrentQuestionIndex(nextIndex);
        setRevealed(nextQuestion.answer.split('').map((c) => c === ' '));
        setCurrentScore(nextQuestion.baseScore);
        setAttemptsLeft(MAX_ATTEMPTS);
        setAttemptsList([]);
        setInput("");
        setStatus("");
        setFeedbackType("");
        setShowCorrectAnswer(false);
        pausedSecondsRef.current = 0;
      } else {
        setGameOver(true);
      }
      setIsPaused(false);
    } else {
      setIsPaused((prev) => !prev);
      if (isPaused) {
        pausedSecondsRef.current = 0;
      }
    }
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
    setActiveGameCode("");
    setChallengeInput("");
    setCodeError("");
    pausedSecondsRef.current = 0;
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(pendingCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } catch {
      // clipboard API mevcut değil (güvensiz bağlam vs.)
    }
  };

  const hasUnrevealed = revealed.some((rev) => !rev);
  const canUseJoker = !isPaused && !gameOver && !showCorrectAnswer;

  if (!gameStarted) {
    return (
      <section id="game" className="mx-auto max-w-4xl px-6 py-16 md:px-8">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-cyan-50 p-8 shadow-sm">
          <h2 className="text-3xl font-bold text-slate-900 text-center">Kelime Oyunu</h2>
          <p className="mt-4 text-slate-600 text-center">
            14 sorudan oluşan bir oyun. Her soruya 3 hak vardır. Doğru tahmin ettiğinde puan kazanın, yanlış yaptığında puan kaybedersiniz.
          </p>
          <p className="mt-2 text-sm text-slate-500 text-center">
            Toplam süre: 4 dakika. Joker ile harf açabilirsiniz. Süreyi durdurduğunuzda 15 saniye içinde cevap girmezseniz bir hak kaybedersiniz.
          </p>

          {/* Oyun kodu - başlamadan önce göster */}
          <div className="mt-6 rounded-xl bg-white border border-indigo-200 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Oyun Kodun
            </p>
            <div className="flex items-center justify-center gap-3">
              <span
                aria-label="Oyun kodu"
                className="font-mono text-3xl font-bold tracking-widest text-indigo-600"
              >
                {pendingCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                {codeCopied ? "Kopyalandı ✓" : "Kopyala"}
              </button>
              <button
                onClick={() => { setPendingCode(generateGameCode()); setCodeCopied(false); }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Yeni Kod
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Bu kodu arkadaşınla paylaş, aynı anda yarışın!
            </p>
          </div>

          <button
            onClick={() => handleStartGame(pendingCode)}
            className="mt-4 w-full rounded-lg bg-indigo-600 px-8 py-3 text-lg font-semibold text-white shadow-lg transition hover:bg-indigo-700"
          >
            Yeni Oyun Başlat
          </button>

          {/* Arkadaşın kodu var mı? */}
          <div className="mt-6 border-t border-slate-200 pt-6">
            <p className="text-sm font-semibold text-slate-700 text-center mb-3">
              Arkadaşının kodu var mı?
            </p>
            <div className="flex gap-2">
              <input
                value={challengeInput}
                onChange={(e) => {
                  setChallengeInput(e.target.value.toUpperCase().trim());
                  setCodeError("");
                }}
                placeholder="Oyun kodu girin (ör. A7X2K)"
                maxLength={5}
                className={`flex-1 rounded-lg border px-4 py-2 text-slate-800 font-mono tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
                  codeError
                    ? "border-red-400 focus:border-red-400"
                    : "border-slate-300 focus:border-indigo-500"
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
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
              >
                Oyna
              </button>
            </div>
            {codeError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {codeError}
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="game" className="mx-auto max-w-4xl px-6 py-16 md:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Kelime Oyunu</h2>
        <p className="mt-2 text-sm text-slate-600">
          Soru {currentQuestionIndex + 1} / {gameQuestions.length}: {currentQuestion.clue}
        </p>
        {activeGameCode && (
          <p className="mt-1 text-xs text-slate-400">
            Oyun kodu: <span className="font-mono font-semibold tracking-widest text-slate-600">{activeGameCode}</span>
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              timeLeft <= 30 ? "bg-red-100 text-red-700" : "bg-indigo-100 text-indigo-700"
            }`}
          >
            Süre: {formatTime(timeLeft)}
          </span>
          <span
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              totalScore < 0 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
            }`}
          >
            Toplam Puan: {totalScore}
          </span>
          <span className="rounded-lg bg-yellow-100 px-4 py-2 text-sm font-semibold text-yellow-700">
            Soru Puanı: {currentScore}
          </span>
          <span className="rounded-lg bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
            Hak Kaldı: {attemptsLeft}
          </span>
        </div>

        <div className="mt-6 text-slate-900">
          <p className="mb-2 font-semibold">Kelime:</p>
          <div className="flex flex-wrap gap-3">
            {currentQuestion.answer.split('').map((char, index) => {
              if (char === ' ') {
                return (
                  <div key={index} className="flex items-center self-center" aria-label="boşluk">
                    <div className="h-1 w-6 rounded bg-slate-400" />
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  style={{
                    clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                    width: "52px",
                    height: "58px",
                  }}
                  className={`flex items-center justify-center text-lg font-bold transition-colors duration-300 ${
                    revealed[index]
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-200 text-slate-400"
                  }`}
                >
                  {revealed[index] ? char.toLocaleUpperCase("tr-TR") : ""}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-4">
          <button
            onClick={handleJoker}
            disabled={!canUseJoker || !hasUnrevealed}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            Joker (Harf Aç)
          </button>
          <button
            onClick={togglePause}
            disabled={gameOver || (isPaused && !showCorrectAnswer)}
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
              disabled={gameOver || showCorrectAnswer}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
            />
          </label>

          <button
            type="submit"
            disabled={gameOver || showCorrectAnswer}
            className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50 md:w-36"
          >
            Gönder
          </button>
        </form>

        {attemptsList.length > 0 && (
          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <p className="mb-2 text-sm font-semibold text-slate-700">Girilen Cevaplar:</p>
            <ul className="space-y-1">
              {attemptsList.map((attempt, idx) => (
                <li key={idx} className="text-sm text-slate-600">
                  {idx + 1}. {attempt}
                </li>
              ))}
            </ul>
          </div>
        )}

        {status && (
          <div className={`mt-4 rounded-lg p-4 text-center text-sm font-semibold ${
            feedbackType === "correct"
              ? "bg-green-100 text-green-700"
              : feedbackType === "wrong"
                ? "bg-red-100 text-red-700"
                : "text-slate-600"
          }`}>
            {status}
          </div>
        )}

        {gameOver && (
          <div className="mt-6 rounded-lg bg-slate-100 p-6 text-center">
            <p className="text-2xl font-bold text-slate-900">Oyun Bitti!</p>
            <p className="mt-2 text-lg text-slate-700">
              Final Skor: <span className={totalScore < 0 ? "text-red-600" : "text-green-600"}>{totalScore}</span>
            </p>
            {activeGameCode && (
              <div className="mt-4 rounded-lg bg-white border border-slate-200 px-4 py-3 inline-block">
                <p className="text-xs text-slate-500 mb-1">Arkadaşına bu kodu ver, aynı oyunu oynasın:</p>
                <p className="font-mono text-2xl font-bold tracking-widest text-indigo-600">{activeGameCode}</p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={handleGoToStart}
                className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Yeni Oyun
              </button>
              <button
                onClick={() => handleStartGame(activeGameCode)}
                className="rounded-lg bg-emerald-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Aynı Oyunu Tekrar Oyna
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
