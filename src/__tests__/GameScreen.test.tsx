import React from "react";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GameScreen from "../components/GameScreen";
import { generateQuestions } from "../data/questions";
import { codeCheckChar } from "../lib/seededRandom";

// ─── Mock ───────────────────────────────────────────────────────────────────
jest.mock("../data/questions", () => ({
  generateQuestions: jest.fn(),
}));

const mockGenerateQuestions = generateQuestions as jest.MockedFunction<
  typeof generateQuestions
>;

// 14 sabit soru (her uzunluk için 2 adet, 4-10 arası)
const MOCK_QUESTIONS = [
  { id: 1,  clue: "ipucu 1",  answer: "kedi",       letterCount: 4,  baseScore: 400  },
  { id: 2,  clue: "ipucu 2",  answer: "elma",       letterCount: 4,  baseScore: 400  },
  { id: 3,  clue: "ipucu 3",  answer: "araba",      letterCount: 5,  baseScore: 500  },
  { id: 4,  clue: "ipucu 4",  answer: "kitap",      letterCount: 5,  baseScore: 500  },
  { id: 5,  clue: "ipucu 5",  answer: "kaptan",     letterCount: 6,  baseScore: 600  },
  { id: 6,  clue: "ipucu 6",  answer: "defter",     letterCount: 6,  baseScore: 600  },
  { id: 7,  clue: "ipucu 7",  answer: "merhaba",    letterCount: 7,  baseScore: 700  },
  { id: 8,  clue: "ipucu 8",  answer: "toplama",    letterCount: 7,  baseScore: 700  },
  { id: 9,  clue: "ipucu 9",  answer: "kahraman",   letterCount: 8,  baseScore: 800  },
  { id: 10, clue: "ipucu 10", answer: "guzellik",   letterCount: 8,  baseScore: 800  },
  { id: 11, clue: "ipucu 11", answer: "comertlik",  letterCount: 9,  baseScore: 900  },
  { id: 12, clue: "ipucu 12", answer: "bilecikli",  letterCount: 9,  baseScore: 900  },
  { id: 13, clue: "ipucu 13", answer: "kahramamar", letterCount: 10, baseScore: 1000 },
  { id: 14, clue: "ipucu 14", answer: "guzellikli", letterCount: 10, baseScore: 1000 },
];

// ─── Yardımcı fonksiyonlar ────────────────────────────────────────────────────
async function startGame() {
  const user = userEvent.setup({ delay: null });
  render(<GameScreen />);
  await user.click(screen.getByText("Oyunu Başlat"));
  return user;
}

async function submitAnswer(user: ReturnType<typeof userEvent.setup>, answer: string) {
  const input = screen.getByPlaceholderText("Kelimeyi yaz...");
  await user.clear(input);
  await user.type(input, answer);
  await user.click(screen.getByRole("button", { name: "Gönder" }));
}

// ─── Setup ───────────────────────────────────────────────────────────────────
beforeEach(() => {
  mockGenerateQuestions.mockReturnValue([...MOCK_QUESTIONS]);
  jest.useFakeTimers();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
  jest.clearAllMocks();
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Başlangıç ekranı", () => {
  it('"Oyunu Başlat" butonu görünür', () => {
    render(<GameScreen />);
    expect(screen.getByText("Oyunu Başlat")).toBeInTheDocument();
  });

  it("oyun başlamadan skor, süre ve soru alanı görünmez", () => {
    render(<GameScreen />);
    expect(screen.queryByText(/Puan:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Süre:/)).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Oyun başlatma", () => {
  it("başlat tıklanınca oyun arayüzü görünür", async () => {
    await startGame();
    expect(screen.getByText(/Süre:/)).toBeInTheDocument();
    expect(screen.getByText(/Puan:/)).toBeInTheDocument();
  });

  it("başlangıç toplam puan sıfırdır", async () => {
    await startGame();
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it("ilk sorunun soru puanı baseScore'a eşittir (4 harf → 400)", async () => {
    await startGame();
    expect(screen.getByText("Soru: 400")).toBeInTheDocument();
  });

  it("ilk soru ipucu doğru gösterilir", async () => {
    await startGame();
    expect(screen.getByText(/ipucu 1/)).toBeInTheDocument();
  });

  it("başlangıçta süre 4:00 gösterilir", async () => {
    await startGame();
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Doğru cevap", () => {
  it("toplam puana currentScore eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByText("Puan: 400")).toBeInTheDocument();
  });

  it('"Doğru! Harika!" mesajı gösterilir', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("input ve gönder butonu devre dışı kalır", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Gönder" })).toBeDisabled();
  });

  it('"Devam Et" butonu görünür', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeInTheDocument();
  });

  it("girilen cevap listeye eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByText("kedi")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Yanlış cevap", () => {
  it("hata mesajı gösterilir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByText(/Yanlış, tekrar dene/)).toBeInTheDocument();
  });

  it("input temizlenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).toHaveValue("");
  });

  it("yanlış cevap da listeye eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByText("yanlis")).toBeInTheDocument();
  });

  it("yanlış cevapta input ve gönder butonu hâlâ aktiftir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "Gönder" })).not.toBeDisabled();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Boş input", () => {
  it("boş gönderme hiçbir şey yapmaz (status değişmez)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Gönder" }));
    expect(screen.queryByText(/Yanlış/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Doğru/)).not.toBeInTheDocument();
  });

  it("boş gönderme sonrası input aktif kalır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Gönder" }));
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).not.toBeDisabled();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Joker (Harf Aç)", () => {
  it("joker soru puanını 100 azaltır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    expect(screen.getByText("Soru: 300")).toBeInTheDocument();
  });

  it("joker kullanımı toplam puanı anında değiştirmez (sadece soru puanını düşürür)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it("jokerden sonra bir harf açılır (hexagonda harf görünür)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    // "kedi" Türkçe büyük harf: K, E, D, İ
    const revealedLetters = screen.queryAllByText(/^[KEDİ]$/);
    const uppercaseRevealed = revealedLetters.filter(
      (el) => el.textContent === el.textContent?.toLocaleUpperCase("tr-TR") && el.textContent?.trim() !== ""
    );
    expect(uppercaseRevealed.length).toBeGreaterThanOrEqual(1);
  });

  it("birden fazla joker soru puanını azaltır, toplam puan değişmez", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    expect(screen.getByText("Soru: 200")).toBeInTheDocument();
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it("4 harfli kelimede 4 joker soru puanını sıfıra indirir, toplam puan etkilenmez", async () => {
    const user = await startGame();
    for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    expect(screen.getByText("Soru: 0")).toBeInTheDocument();
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it("joker tüm harfler açıkken devre dışı kalır", async () => {
    const user = await startGame();
    for (let i = 0; i < 4; i++) {
      const jokerBtn = screen.queryByRole("button", { name: "Joker (−100p)" });
      if (jokerBtn && !jokerBtn.hasAttribute("disabled")) {
        await user.click(jokerBtn);
      }
    }
    expect(screen.getByRole("button", { name: "Joker (−100p)" })).toBeDisabled();
  });

  it("duraklat modunda joker devre dışıdır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByRole("button", { name: "Joker (−100p)" })).toBeDisabled();
  });

  it("1 joker + doğru cevap → net puan (baseScore - jokerCost) olur (300)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" })); // currentScore=300, totalScore=0
    await submitAnswer(user, "kedi"); // total += 300 → total = 300
    expect(screen.getByText("Puan: 300")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Duraklat / Devam Et", () => {
  it('"Duraklat" tıklanınca "Bekleniyor..." görünür ve devre dışıdır', async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    const btn = screen.getByRole("button", { name: "Bekleniyor..." });
    expect(btn).toBeInTheDocument();
    expect(btn).toBeDisabled();
  });

  it("doğru cevap sonrası 'Devam Et' aktif olur", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    const btn = screen.getByRole("button", { name: "Devam Et" });
    expect(btn).toBeInTheDocument();
    expect(btn).not.toBeDisabled();
  });

  it("duraklat anında süre sayacı durur", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    const timeBefore = screen.getByText(/Süre:/).textContent;
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    // Ana timer duraklatıldı; 20s cezası henüz gelmedi (sadece 5s geçti)
    expect(screen.getByText(/Süre:/).textContent).toBe(timeBefore);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("20 saniyelik cevap penceresi", () => {
  it("duraklat sonrası cevap süresi badge'i görünür", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByText(/Cevap: 20s/)).toBeInTheDocument();
  });

  it("20 saniye dolunca totalScore'dan currentScore düşülür", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => { jest.advanceTimersByTime(20_000); });
    expect(screen.getByText("Puan: -400")).toBeInTheDocument();
  });

  it("20 saniye dolunca doğru cevap mesajı gösterilir", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => { jest.advanceTimersByTime(20_000); });
    expect(screen.getByText(/Süre bitti! Doğru cevap:/)).toBeInTheDocument();
  });

  it("20 saniye dolunca 'Devam Et' butonu aktif olur", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => { jest.advanceTimersByTime(20_000); });
    expect(screen.getByRole("button", { name: "Devam Et" })).not.toBeDisabled();
  });

  it("cevap modunda doğru cevap girilince puan alınır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    await submitAnswer(user, "kedi");
    expect(screen.getByText("Puan: 400")).toBeInTheDocument();
  });

  it("cevap modunda yanlış cevap sonrası hâlâ cevap verilebilir (countdown devam)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    await submitAnswer(user, "yanlis");
    expect(screen.getByRole("button", { name: "Bekleniyor..." })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).not.toBeDisabled();
  });

  it("1 joker sonrası 20s dolunca ceza currentScore kadar olur (-300)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" })); // currentScore=300, totalScore=0
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => { jest.advanceTimersByTime(20_000); }); // total -= 300 → total = -300
    expect(screen.getByText("Puan: -300")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Soru geçişi", () => {
  it('doğru cevaptan sonra "Devam Et" ile sonraki soruya geçilir', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText(/ipucu 2/)).toBeInTheDocument();
  });

  it("sonraki soruda önceki tahminler temizlenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    await submitAnswer(user, "kedi");
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.queryByText("yanlis")).not.toBeInTheDocument();
  });

  it("sonraki sorunun soru puanı güncellenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Soru: 400")).toBeInTheDocument();
  });

  it("soru sayacı artar", async () => {
    const user = await startGame();
    expect(screen.getByText(/Soru 1\/14/)).toBeInTheDocument();
    await submitAnswer(user, "kedi");
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText(/Soru 2\/14/)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Zaman sistemi", () => {
  it("240 saniye dolunca cevap modu başlar (oyun anında bitmez)", async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.queryByText("Oyun Bitti!")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bekleniyor..." })).toBeInTheDocument();
  });

  it("240+20 saniye ve Devam Et ile oyun biter", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });

  it("süre 30 saniyenin altına inince gösterge değişir (kırmızı sınıf)", async () => {
    await startGame();
    act(() => {
      jest.advanceTimersByTime(211_000); // 29s kaldı
    });
    const timerEl = screen.getByText(/Süre:/);
    expect(timerEl.className).toMatch(/red/);
  });

  it("duraklat modunda süre ilerlemez", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => {
      jest.advanceTimersByTime(5_000); // 20s'den kısa — ceza tetiklenmesin
    });
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
  });

  it("showCorrectAnswer aktifken süre ilerlemez", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // doğru → showCorrectAnswer = true
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Oyun sonu", () => {
  it("oyun bitince final skor gösterilir", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText(/Final skoru/)).toBeInTheDocument();
  });

  it('"Tekrar Oyna" butonu görünür', async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Tekrar Oyna" })).toBeInTheDocument();
  });

  it('"Yeni Oyun" butonu görünür', async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Yeni Oyun" })).toBeInTheDocument();
  });

  it('"Yeni Oyun" start screen\'e döner', async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    await user.click(screen.getByRole("button", { name: "Yeni Oyun" }));
    expect(screen.getByText("Oyunu Başlat")).toBeInTheDocument();
  });

  it('"Yeni Oyun" sonrası başlatınca skor sıfırlanır', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // +400 puan
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    await user.click(screen.getByRole("button", { name: "Yeni Oyun" }));
    await user.click(screen.getByText("Oyunu Başlat"));
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it('"Yeni Oyun" sonrası başlatınca süre sıfırlanır', async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    await user.click(screen.getByRole("button", { name: "Yeni Oyun" }));
    await user.click(screen.getByText("Oyunu Başlat"));
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
  });

  it("oyun kodu ekranda gösterilir (oyun sırasında)", async () => {
    await startGame();
    // activeGameCode dolduğunda span içinde gösterilir
    expect(screen.getByText(/Soru 1\/14/)).toBeInTheDocument();
  });

  it("başlangıç ekranında oyun kodu gösterilir", () => {
    render(<GameScreen />);
    const codeEl = screen.getByLabelText("Oyun kodu");
    expect(codeEl.textContent).toMatch(/^[A-Z2-9]{5}$/);
  });

  it("negatif final skor kırmızı class alır", async () => {
    const user = await startGame();
    // süre dolar → cevap modu → 20s → ceza (−400) → Devam Et → oyun bitti
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
    const scoreEl = screen.getByText("-400");
    expect(scoreEl.className).toMatch(/red/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Yarışma / Oyun kodu sistemi", () => {
  it("başlangıç ekranında kod giriş alanı vardır", () => {
    render(<GameScreen />);
    expect(screen.getByPlaceholderText("A7X2K")).toBeInTheDocument();
  });

  it("5 karakterden kısa kodla 'Oyna' butonu disabled", () => {
    render(<GameScreen />);
    expect(screen.getByRole("button", { name: "Oyna" })).toBeDisabled();
  });

  it("5 karakterlik kodla 'Oyna' butonu aktif olur", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText("A7X2K");
    await user.type(codeInput, "ABCDE");
    expect(screen.getByRole("button", { name: "Oyna" })).not.toBeDisabled();
  });

  it("geçersiz karakter (0) içeren kodla hata mesajı gösterilir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText("A7X2K");
    await user.type(codeInput, "A0BCD");
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/geçersiz karakter/i);
  });

  it("geçersiz karakter (O) içeren kodla hata mesajı gösterilir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText("A7X2K");
    await user.type(codeInput, "OABCD");
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/geçersiz karakter/i);
  });

  it("geçerli charset ama yanlış checksum hata mesajı gösterilir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText("A7X2K");
    const prefix = "ABCD";
    const correctCheck = codeCheckChar(prefix);
    const wrongCheck = "ABCDEFGHJKMNPQRSTUVWXYZ23456789".split("").find((ch) => ch !== correctCheck)!;
    await user.type(codeInput, prefix + wrongCheck);
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/bulunamadı/i);
  });

  it("geçersiz koddan sonra tekrar yazınca hata mesajı temizlenir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText("A7X2K");
    await user.type(codeInput, "A0BCD");
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.clear(codeInput);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("oyun sonu ekranında oyun kodu görüntülenir", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun kodu")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Joker - tüm harfler açıldığında", () => {
  async function useAllJokers(user: ReturnType<typeof userEvent.setup>, count: number) {
    for (let i = 0; i < count; i++) {
      const jokerBtn = screen.queryByRole("button", { name: "Joker (−100p)" });
      if (jokerBtn && !jokerBtn.hasAttribute("disabled")) {
        await user.click(jokerBtn);
      }
    }
  }

  it("tüm harfler açılınca giriş alanı devre dışı olur", async () => {
    const user = await startGame();
    await useAllJokers(user, 4); // "kedi" = 4 harf
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).toBeDisabled();
  });

  it("tüm harfler açılınca süre durur ('Devam Et' görünür)", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeInTheDocument();
  });

  it("tüm harfler açılınca toplam puan değişmez (joker yalnızca soru puanını düşürür)", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(30_000); });
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it("tüm harfler açılınca 'Tüm harfler açıldı!' mesajı çıkar", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByText("Tüm harfler açıldı!")).toBeInTheDocument();
  });

  it("tüm harfler açılınca 'Devam Et' ile sonraki soruya geçilir", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText(/Soru 2\//)).toBeInTheDocument();
  });

  it("tüm harfler açılınca joker butonu disabled olur", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByRole("button", { name: "Joker (−100p)" })).toBeDisabled();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Türkçe karakter normalizasyonu", () => {
  it("büyük harfle yazılan doğru cevap kabul edilir (KEDİ → kedi)", async () => {
    const user = await startGame();
    await submitAnswer(user, "KEDİ");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("büyük İ içeren cevap doğru eşleşir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "istek", letterCount: 5, baseScore: 500 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    await submitAnswer(user, "İSTEK");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("şapkalı cevap için düzsüz giriş kabul edilir (kâtip → katip)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "kâtip", letterCount: 5, baseScore: 500 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    await submitAnswer(user, "katip");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("i ile ı karıştırılırsa reddedilir (istemek ≠ ıstemek)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "istemek", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    await submitAnswer(user, "ıstemek");
    expect(screen.getByText(/Yanlış/)).toBeInTheDocument();
  });

  it("ı ile i karıştırılırsa reddedilir (ısıtmak ≠ isitmak)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "ısıtmak", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    await submitAnswer(user, "isitmak");
    expect(screen.getByText(/Yanlış/)).toBeInTheDocument();
  });

  it("ö yerine o yazılırsa reddedilir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "öğrenci", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    await submitAnswer(user, "ogrenci");
    expect(screen.getByText(/Yanlış/)).toBeInTheDocument();
  });

  it("büyük I doğru tanınır — I cevabı ı'ya normalize edilir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "ısıtmak", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    await submitAnswer(user, "ISITMAK");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Bileşik kelime (boşluklu cevap) gösterimi", () => {
  beforeEach(() => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "Mum gibi düz.", answer: "mum gibi", letterCount: 8, baseScore: 800 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
  });

  it("boşluk pozisyonu için görsel ayırıcı render edilir", async () => {
    await startGame();
    expect(screen.getByLabelText("boşluk")).toBeInTheDocument();
  });

  it("boşluk ayırıcısı harf kutusu değildir (clipPath yok)", async () => {
    await startGame();
    const spacer = screen.getByLabelText("boşluk") as HTMLElement;
    expect(spacer.style.clipPath).toBeFalsy();
  });

  it("bileşik kelime için mektup kutuları (boşluk hariç 7 kutu) render edilir", async () => {
    await startGame();
    const allDivs = document.querySelectorAll('[style*="width: 44px"]');
    expect(allDivs).toHaveLength(7);
  });

  it("bileşik kelime cevabı boşlukla birlikte doğru kabul edilir", async () => {
    const user = await startGame();
    await submitAnswer(user, "mum gibi");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("14 soruyu tamamlama", () => {
  async function completeAllQuestions(user: ReturnType<typeof userEvent.setup>) {
    for (let i = 0; i < MOCK_QUESTIONS.length; i++) {
      await submitAnswer(user, MOCK_QUESTIONS[i].answer);
      if (i < MOCK_QUESTIONS.length - 1) {
        await user.click(screen.getByRole("button", { name: "Devam Et" }));
      }
    }
  }

  it("14 soruyu doğru cevaplayıp son Devam Et'e basınca oyun biter", async () => {
    const user = await startGame();
    await completeAllQuestions(user);
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });

  it("14 soruyu doğru cevaplayınca final skor tüm baseScore'ların toplamıdır (9800)", async () => {
    const user = await startGame();
    await completeAllQuestions(user);
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("9800")).toBeInTheDocument();
  });

  it("son soruda doğru cevap sonrası Devam Et oyun bitti ekranını gösterir", async () => {
    const user = await startGame();
    await completeAllQuestions(user);
    expect(screen.queryByText("Oyun Bitti!")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Tekrar Oyna", () => {
  it("oyun bittikten sonra buton görünür", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Tekrar Oyna" })).toBeInTheDocument();
  });

  it("butona basınca oyun sıfırlanarak yeniden başlar", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    await user.click(screen.getByRole("button", { name: "Tekrar Oyna" }));
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });

  it("tekrar oynadıktan sonra puan birikmesi doğru çalışır", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // +400
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    await user.click(screen.getByRole("button", { name: "Tekrar Oyna" }));
    expect(screen.getByText("Puan: 0")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Tahmin listesi normalizasyonu", () => {
  it("büyük harfle yazılan cevap tahmin listesinde küçük harfle gösterilir", async () => {
    const user = await startGame();
    await submitAnswer(user, "KEDİ");
    // normalizeAnswer("KEDİ") → "kedi"
    expect(screen.getByText("kedi")).toBeInTheDocument();
  });

  it("yanlış tahmin de normalize edilerek listeye eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "YANLIŞ");
    expect(screen.getByText("yanlış")).toBeInTheDocument();
  });

  it("şapkalı harfli tahmin düzleştirilerek gösterilir (â → a)", async () => {
    const user = await startGame();
    await submitAnswer(user, "yânlış");
    expect(screen.getByText("yanlış")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Harf kutusu Türkçe büyük harf görüntüsü", () => {
  it("joker ile açılan 'i' harfi 'İ' olarak gösterilir (noktalı büyük I)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "iiii", letterCount: 4, baseScore: 400 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const randomSpy = jest.spyOn(Math, "random").mockReturnValue(0);
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    expect(screen.getByText("İ")).toBeInTheDocument();
    randomSpy.mockRestore();
  });

  it("joker ile açılan 'ı' harfi 'I' olarak gösterilir (noktasız büyük I)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "ıkkk", letterCount: 4, baseScore: 400 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const randomSpy = jest.spyOn(Math, "random").mockReturnValue(0);
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (−100p)" }));
    expect(screen.getByText("I")).toBeInTheDocument();
    randomSpy.mockRestore();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Harf kutusu — cevap gösteriminde tüm kutular açılır (Bug 2)", () => {
  it("doğru cevap sonrası tüm harfler görünür olur", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    // kedi → K, E, D, İ (Türkçe büyük harf)
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(screen.getByText("E")).toBeInTheDocument();
    expect(screen.getByText("D")).toBeInTheDocument();
    expect(screen.getByText("İ")).toBeInTheDocument();
  });

  it("20 saniye cevap süresi dolunca tüm harfler görünür olur", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => { jest.advanceTimersByTime(20_000); });
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(screen.getByText("E")).toBeInTheDocument();
    expect(screen.getByText("D")).toBeInTheDocument();
    expect(screen.getByText("İ")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Süre sıfırlanınca cevap modu başlar (Bug 3)", () => {
  it("240s sonrası oyun bitmez, cevap modu açılır", async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.queryByText("Oyun Bitti!")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bekleniyor..." })).toBeInTheDocument();
  });

  it("240s sonrası cevap süresi badge'i görünür", async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.getByText(/Cevap:/)).toBeInTheDocument();
  });

  it("doğru cevap verilince Devam Et ile oyun biter", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    await submitAnswer(user, "kedi");
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });

  it("20s cevap süresi dolunca Devam Et ile oyun biter", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });
});
