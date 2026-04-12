/**
 * Türkçe-duyarlı cevap normalleştirme:
 * - toLocaleLowerCase("tr-TR") ile I→ı, İ→i doğru çevrilir (i/ı ayrımı korunur)
 * - Şapkalı harfler (â,î,û,ê,ô) karşılıklarına (a,i,u,e,o) eşitlenir
 */
export function normalizeAnswer(str: string): string {
  return str
    .toLocaleLowerCase("tr-TR")
    .replace(/â/g, "a")
    .replace(/î/g, "i")
    .replace(/û/g, "u")
    .replace(/ê/g, "e")
    .replace(/ô/g, "o");
}
