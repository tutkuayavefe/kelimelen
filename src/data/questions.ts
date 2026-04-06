export interface Question {
  id: number;
  clue: string;
  answer: string;
  letterCount: number;
  baseScore: number;
}

export interface WordEntry {
  clue: string;
  answer: string;
}

import words4 from "./words/words4";
import words5 from "./words/words5";
import words6 from "./words/words6";
import words7 from "./words/words7";
import words8 from "./words/words8";
import words9 from "./words/words9";
import words10 from "./words/words10";

const wordBank: Record<number, WordEntry[]> = {
  4: words4,
  5: words5,
  6: words6,
  7: words7,
  8: words8,
  9: words9,
  10: words10,
};

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateQuestions(): Question[] {
  const questions: Question[] = [];
  let id = 1;

  for (let letterCount = 4; letterCount <= 10; letterCount++) {
    const pool = wordBank[letterCount];
    const picked = shuffle(pool).slice(0, 2);
    for (const entry of picked) {
      questions.push({
        id: id++,
        clue: entry.clue,
        answer: entry.answer,
        letterCount,
        baseScore: letterCount * 100,
      });
    }
  }

  return questions;
}