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
import { seededShuffle, prngFromCode } from "../lib/seededRandom";

const wordBank: Record<number, WordEntry[]> = {
  4: words4,
  5: words5,
  6: words6,
  7: words7,
  8: words8,
  9: words9,
  10: words10,
};

/**
 * gameCode verilirse aynı kod her zaman aynı soru setini üretir.
 * gameCode verilmezse Math.random ile rastgele üretilir.
 */
export function generateQuestions(gameCode?: string): Question[] {
  const rand = gameCode
    ? prngFromCode(gameCode)
    : () => Math.random();

  const questions: Question[] = [];
  let id = 1;

  for (let letterCount = 4; letterCount <= 10; letterCount++) {
    const pool = wordBank[letterCount];
    // Keep the seeded order. Skip combining marks and punctuation that would
    // otherwise consume a letter tile and a joker.
    const shuffled = seededShuffle(pool, rand);
    const picked: WordEntry[] = [];
    for (const entry of shuffled) {
      if (entry.answer.length !== letterCount || !/^[a-zçğıöşüâîûêô]+$/.test(entry.answer)) continue;
      picked.push(entry);
      if (picked.length === 2) break;
    }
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