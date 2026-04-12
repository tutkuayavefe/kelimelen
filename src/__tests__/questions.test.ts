import { generateQuestions, Question } from "../data/questions";

describe("generateQuestions", () => {
  let questions: Question[];

  beforeEach(() => {
    questions = generateQuestions();
  });

  // ─── Temel yapı ────────────────────────────────────────────────────────────
  it("tam olarak 14 soru döner", () => {
    expect(questions).toHaveLength(14);
  });

  it("her soru gerekli alanları içerir", () => {
    for (const q of questions) {
      expect(q).toHaveProperty("id");
      expect(q).toHaveProperty("clue");
      expect(q).toHaveProperty("answer");
      expect(q).toHaveProperty("letterCount");
      expect(q).toHaveProperty("baseScore");
    }
  });

  it("id'ler 1'den başlar ve sıralıdır", () => {
    questions.forEach((q, i) => {
      expect(q.id).toBe(i + 1);
    });
  });

  // ─── Harf uzunlukları ──────────────────────────────────────────────────────
  it("her harf uzunluğu (4-10) tam olarak 2 kez gelir", () => {
    const counts: Record<number, number> = {};
    for (const q of questions) {
      counts[q.letterCount] = (counts[q.letterCount] ?? 0) + 1;
    }
    for (let len = 4; len <= 10; len++) {
      expect(counts[len]).toBe(2);
    }
  });

  it("letterCount değerleri 4 ile 10 arasındadır", () => {
    for (const q of questions) {
      expect(q.letterCount).toBeGreaterThanOrEqual(4);
      expect(q.letterCount).toBeLessThanOrEqual(10);
    }
  });

  it("sorular 4'ten 10'a doğru sıralıdır (artan letterCount)", () => {
    // Her çift aynı letterCount'a sahip olmalı, çiftler sıralı gelmeli
    for (let i = 2; i < questions.length; i++) {
      expect(questions[i].letterCount).toBeGreaterThanOrEqual(
        questions[i - 2].letterCount
      );
    }
  });

  // ─── Puan sistemi ──────────────────────────────────────────────────────────
  it("baseScore = letterCount × 100", () => {
    for (const q of questions) {
      expect(q.baseScore).toBe(q.letterCount * 100);
    }
  });

  it("4 harfli soru 400 baseScore'a sahiptir", () => {
    const q4 = questions.find((q) => q.letterCount === 4);
    expect(q4?.baseScore).toBe(400);
  });

  it("10 harfli soru 1000 baseScore'a sahiptir", () => {
    const q10 = questions.find((q) => q.letterCount === 10);
    expect(q10?.baseScore).toBe(1000);
  });

  // ─── İçerik kontrolleri ───────────────────────────────────────────────────
  it("clue ve answer boş string değildir", () => {
    for (const q of questions) {
      expect(q.clue.trim()).not.toBe("");
      expect(q.answer.trim()).not.toBe("");
    }
  });

  // ─── Rastgelelik ──────────────────────────────────────────────────────────
  it("iki ayrı çağrı farklı soru setleri üretebilir", () => {
    // 50 denemede en az bir farklı set gelmesi beklenir
    const first = generateQuestions().map((q) => q.answer).join(",");
    let gotDifferent = false;
    for (let i = 0; i < 50; i++) {
      const other = generateQuestions().map((q) => q.answer).join(",");
      if (other !== first) {
        gotDifferent = true;
        break;
      }
    }
    expect(gotDifferent).toBe(true);
  });

  // ─── Seed / Oyun kodu ─────────────────────────────────────────────────────
  it("aynı gameCode her zaman aynı soru setini üretir", () => {
    const a = generateQuestions("TESTX").map((q) => q.answer).join(",");
    const b = generateQuestions("TESTX").map((q) => q.answer).join(",");
    expect(a).toBe(b);
  });

  it("farklı gameCode farklı soru seti üretir", () => {
    const a = generateQuestions("AAAAA").map((q) => q.answer).join(",");
    const b = generateQuestions("BBBBB").map((q) => q.answer).join(",");
    expect(a).not.toBe(b);
  });

  it("gameCode büyük/küçük harf duyarsızdır (testx = TESTX)", () => {
    const a = generateQuestions("testx").map((q) => q.answer).join(",");
    const b = generateQuestions("TESTX").map((q) => q.answer).join(",");
    expect(a).toBe(b);
  });

  it("seed'li soru seti de 14 soru döner", () => {
    expect(generateQuestions("HELLO")).toHaveLength(14);
  });

  it("seed'li soru seti de harf dağılımını korur", () => {
    const questions = generateQuestions("HELLO");
    const counts: Record<number, number> = {};
    for (const q of questions) {
      counts[q.letterCount] = (counts[q.letterCount] ?? 0) + 1;
    }
    for (let len = 4; len <= 10; len++) {
      expect(counts[len]).toBe(2);
    }
  });
});
