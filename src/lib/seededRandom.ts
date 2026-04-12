/**
 * mulberry32 — hızlı, deterministik 32-bit PRNG.
 * Aynı seed her zaman aynı sayı dizisini üretir.
 */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seed string'ini sayıya çeviren basit hash (djb2). */
function hashSeed(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

/**
 * Verilen seed ile seed'li bir Fisher-Yates shuffle döner.
 * seed parametresi yoksa Math.random kullanılır (geriye dönük uyumluluk).
 */
export function seededShuffle<T>(array: T[], rand: () => number): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 5 karakterlik insan-okunur oyun kodu üretir.
 * Karıştırılabilecek karakterler (0/O, 1/I/l) hariç tutulmuştur.
 */
export const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * İlk 4 karakterden deterministik kontrol karakteri türetir.
 * generateGameCode() her kodun 5. karakterini bu fonksiyonla oluşturur;
 * isValidGameCode() de aynı kontrolü yaparak rastgele girilen kodları reddeder.
 */
export function codeCheckChar(first4: string): string {
  const hash = hashSeed(first4.toUpperCase());
  return CODE_CHARS[hash % CODE_CHARS.length];
}

/** Yalnızca karakter seti kontrolü (checksum olmadan). */
export function hasValidChars(code: string): boolean {
  return code.length === 5 && [...code].every((ch) => CODE_CHARS.includes(ch));
}

export function generateGameCode(): string {
  let prefix = "";
  for (let i = 0; i < 4; i++) {
    prefix += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return prefix + codeCheckChar(prefix);
}

/** Oyun kodundan PRNG fonksiyonu üretir. */
export function prngFromCode(code: string): () => number {
  return mulberry32(hashSeed(code.toUpperCase().trim()));
}

/** Girilen kodun hem geçerli karakterler hem de checksum açısından doğruluğunu kontrol eder. */
export function isValidGameCode(code: string): boolean {
  if (!hasValidChars(code)) return false;
  return code[4] === codeCheckChar(code.slice(0, 4));
}
