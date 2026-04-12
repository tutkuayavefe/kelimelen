import { normalizeAnswer } from "../lib/normalizeAnswer";

describe("normalizeAnswer", () => {
  // ─── Temel küçültme ────────────────────────────────────────────────────────
  it("zaten küçük harfli Türkçe kelimeyi değiştirmez", () => {
    expect(normalizeAnswer("acun")).toBe("acun");
  });

  it("Latin büyük harfleri küçültür", () => {
    expect(normalizeAnswer("ABLA")).toBe("abla");
  });

  // ─── Türkçe büyük/küçük harf (kritik I/İ ayrımı) ─────────────────────────
  it("büyük I'yı ı olarak küçültür (İngilizce değil Türkçe davranış)", () => {
    expect(normalizeAnswer("ISITMAK")).toBe("ısıtmak");
  });

  it("büyük İ'yi i olarak küçültür", () => {
    expect(normalizeAnswer("İSTEMEK")).toBe("istemek");
  });

  it("I ve İ'yi aynı anda doğru çevirir", () => {
    expect(normalizeAnswer("İSTİKBAL")).toBe("istikbal");
  });

  // ─── i / ı ayrımı korunur ──────────────────────────────────────────────────
  it("küçük i'yi ı'ya dönüştürmez", () => {
    expect(normalizeAnswer("istemek")).toBe("istemek");
  });

  it("küçük ı'yı i'ye dönüştürmez", () => {
    expect(normalizeAnswer("ısıtmak")).toBe("ısıtmak");
  });

  it("i ve ı farklı sonuç verir (karışmamalı)", () => {
    expect(normalizeAnswer("istemek")).not.toBe(normalizeAnswer("ıstemek"));
  });

  // ─── Diğer Türkçe harfler normalize edilmez ───────────────────────────────
  it("ö değişmez", () => {
    expect(normalizeAnswer("öğrenci")).toBe("öğrenci");
  });

  it("ü değişmez", () => {
    expect(normalizeAnswer("üzüm")).toBe("üzüm");
  });

  it("ş değişmez", () => {
    expect(normalizeAnswer("şeker")).toBe("şeker");
  });

  it("ğ değişmez", () => {
    expect(normalizeAnswer("ağaç")).toBe("ağaç");
  });

  it("ç değişmez", () => {
    expect(normalizeAnswer("çiçek")).toBe("çiçek");
  });

  // ─── Şapkalı harfler düzleştirilir ────────────────────────────────────────
  it("â → a", () => {
    expect(normalizeAnswer("kâr")).toBe("kar");
  });

  it("î → i", () => {
    expect(normalizeAnswer("îman")).toBe("iman");
  });

  it("û → u", () => {
    expect(normalizeAnswer("rûh")).toBe("ruh");
  });

  it("ê → e", () => {
    expect(normalizeAnswer("êdi")).toBe("edi");
  });

  it("ô → o", () => {
    expect(normalizeAnswer("ôda")).toBe("oda");
  });

  it("büyük harfli şapkalı da düzleştirilir (Â → a)", () => {
    // toLocaleLowerCase önce küçültür, sonra replace çalışır
    expect(normalizeAnswer("Â")).toBe("a");
  });

  // ─── Cevap eşleştirme senaryoları ─────────────────────────────────────────
  it("şapkalı cevap — kullanıcı düzsüz yazar → eşleşir", () => {
    const answer = "kâtip"; // cevap şapkalı
    const userInput = "katip"; // kullanıcı düzsüz yazdı
    expect(normalizeAnswer(userInput)).toBe(normalizeAnswer(answer));
  });

  it("istemek cevabına ıstemek yazılırsa eşleşmez", () => {
    expect(normalizeAnswer("ıstemek")).not.toBe(normalizeAnswer("istemek"));
  });

  it("öslem ile oslem eşleşmez (ö korunur)", () => {
    expect(normalizeAnswer("öslem")).not.toBe(normalizeAnswer("oslem"));
  });

  it("boş string boş string döner", () => {
    expect(normalizeAnswer("")).toBe("");
  });

  it("baştaki ve sondaki boşluklar değişmez (normalize scope dışında)", () => {
    expect(normalizeAnswer("  acun  ")).toBe("  acun  ");
  });
});
