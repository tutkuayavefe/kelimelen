import {
  generateGameCode,
  isValidGameCode,
  hasValidChars,
  codeCheckChar,
  prngFromCode,
  seededShuffle,
} from "../lib/seededRandom";

const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// ─────────────────────────────────────────────────────────────────────────────
describe("generateGameCode", () => {
  it("5 karakter uzunluğunda kod üretir", () => {
    expect(generateGameCode()).toHaveLength(5);
  });

  it("yalnızca geçerli karakterlerden oluşur", () => {
    for (let i = 0; i < 20; i++) {
      const code = generateGameCode();
      expect([...code].every((ch) => CODE_CHARS.includes(ch))).toBe(true);
    }
  });

  it("üretilen kod her zaman isValidGameCode'u geçer", () => {
    for (let i = 0; i < 20; i++) {
      expect(isValidGameCode(generateGameCode())).toBe(true);
    }
  });

  it("farklı çağrılarda farklı kodlar üretir (olasılıksal)", () => {
    const codes = new Set(Array.from({ length: 10 }, () => generateGameCode()));
    expect(codes.size).toBeGreaterThan(1);
  });
});

// ────────────────────────────────────────────────────────────────────────────────
describe("codeCheckChar", () => {
  it("aynı giriş her zaman aynı sonucu üretir", () => {
    expect(codeCheckChar("ABCD")).toBe(codeCheckChar("ABCD"));
  });

  it("farklı prefix farklı kontrol karakteri üretir (olasılıksal)", () => {
    const results = new Set(
      Array.from({ length: 10 }, (_, i) =>
        codeCheckChar(CODE_CHARS.slice(i, i + 4).padEnd(4, "A"))
      )
    );
    expect(results.size).toBeGreaterThan(1);
  });

  it("sonuç CODE_CHARS içindedir", () => {
    for (let i = 0; i < 10; i++) {
      const prefix = CODE_CHARS.slice(i % 28, (i % 28) + 4);
      expect(CODE_CHARS).toContain(codeCheckChar(prefix));
    }
  });
});

// ────────────────────────────────────────────────────────────────────────────────
describe("hasValidChars", () => {
  it("geçerli 5 karakterlik yapıyı kabul eder (checksum görmezden)", () => {
    expect(hasValidChars("ABCDE")).toBe(true);
    expect(hasValidChars("ZZZZZ")).toBe(true);
    expect(hasValidChars("23456")).toBe(true);
  });

  it("geçersiz karakter içeren yapıyı reddeder", () => {
    expect(hasValidChars("0ABCD")).toBe(false);
    expect(hasValidChars("OABCD")).toBe(false);
    expect(hasValidChars("1ABCD")).toBe(false);
  });

  it("5 karakterden farklı uzunluğu reddeder", () => {
    expect(hasValidChars("ABCD")).toBe(false);
    expect(hasValidChars("ABCDEF")).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("isValidGameCode", () => {
  it("generateGameCode() ile üretilen kodu kabul eder", () => {
    for (let i = 0; i < 10; i++) {
      expect(isValidGameCode(generateGameCode())).toBe(true);
    }
  });

  it("doğru checksum ile geçerli kodu kabul eder", () => {
    const prefix = "ABCD";
    const check = codeCheckChar(prefix);
    expect(isValidGameCode(prefix + check)).toBe(true);
  });

  it("geçerli charset ama yanlış checksum reddeder", () => {
    const prefix = "ABCD";
    const correct = codeCheckChar(prefix);
    const wrong = CODE_CHARS.split("").find((ch) => ch !== correct)!;
    expect(isValidGameCode(prefix + wrong)).toBe(false);
  });

  it("5 karakterden kısa kodu reddeder", () => {
    expect(isValidGameCode("ABCD")).toBe(false);
    expect(isValidGameCode("")).toBe(false);
  });

  it("5 karakterden uzun kodu reddeder", () => {
    expect(isValidGameCode("ABCDEF")).toBe(false);
  });

  it("karıştırılabilir karakter 'O' (sıfıra benzer) içeren kodu reddeder", () => {
    expect(isValidGameCode("OABCD")).toBe(false);
  });

  it("karıştırılabilir karakter '0' (sıfır) içeren kodu reddeder", () => {
    expect(isValidGameCode("0ABCD")).toBe(false);
  });

  it("karıştırılabilir karakter '1' (bir) içeren kodu reddeder", () => {
    expect(isValidGameCode("1ABCD")).toBe(false);
  });

  it("karıştırılabilir karakter 'I' (büyük i) içeren kodu reddeder", () => {
    expect(isValidGameCode("IABCD")).toBe(false);
  });

  it("karıştırılabilir karakter 'L' (büyük l) içeren kodu reddeder", () => {
    expect(isValidGameCode("LABCD")).toBe(false);
  });

  it("küçük harf içeren kodu reddeder", () => {
    expect(isValidGameCode("abcde")).toBe(false);
  });

  it("boşluk içeren kodu reddeder", () => {
    expect(isValidGameCode("AB DE")).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("prngFromCode", () => {
  it("aynı kod aynı sayı dizisini üretir", () => {
    const r1 = prngFromCode("ABCDE");
    const r2 = prngFromCode("ABCDE");
    for (let i = 0; i < 10; i++) {
      expect(r1()).toBe(r2());
    }
  });

  it("farklı kodlar farklı sayı dizileri üretir", () => {
    const r1 = prngFromCode("ABCDE");
    const r2 = prngFromCode("FGHJ2");
    const seq1 = Array.from({ length: 5 }, () => r1());
    const seq2 = Array.from({ length: 5 }, () => r2());
    expect(seq1).not.toEqual(seq2);
  });

  it("büyük/küçük harf farkı sonucu değiştirmez", () => {
    const r1 = prngFromCode("abcde");
    const r2 = prngFromCode("ABCDE");
    expect(r1()).toBe(r2());
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("seededShuffle", () => {
  it("orijinal dizinin tüm elemanlarını korur", () => {
    const arr = [1, 2, 3, 4, 5];
    const rand = prngFromCode("XTEST");
    const result = seededShuffle(arr, rand);
    expect(result.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("orijinal diziyi değiştirmez", () => {
    const arr = [1, 2, 3, 4, 5];
    const rand = prngFromCode("XTEST");
    seededShuffle(arr, rand);
    expect(arr).toEqual([1, 2, 3, 4, 5]);
  });

  it("aynı rand ile çağrılınca aynı sırayı üretir", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result1 = seededShuffle(arr, prngFromCode("SEED1"));
    const result2 = seededShuffle(arr, prngFromCode("SEED1"));
    expect(result1).toEqual(result2);
  });
});
