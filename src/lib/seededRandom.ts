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
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateGameCode(): string {
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

/** Oyun kodundan PRNG fonksiyonu üretir. */
export function prngFromCode(code: string): () => number {
  return mulberry32(hashSeed(code.toUpperCase().trim()));
}
