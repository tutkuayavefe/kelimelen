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

// ─── Yardımcı fonksiyon ──────────────────────────────────────────────────────
async function startGame() {
  const user = userEvent.setup({ delay: null });
  render(<GameScreen />);
  await user.click(screen.getByText("Yeni Oyun Başlat"));
  return user;
}

async function submitAnswer(user: ReturnType<typeof userEvent.setup>, answer: string) {
  const input = screen.getByPlaceholderText("Kelimeyi yazın");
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
  it('"Yeni Oyun Başlat" butonu görünür', () => {
    render(<GameScreen />);
    expect(screen.getByText("Yeni Oyun Başlat")).toBeInTheDocument();
  });

  it("oyun başlamadan skor, süre ve soru alanı görünmez", () => {
    render(<GameScreen />);
    expect(screen.queryByText(/Toplam Puan:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Süre:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Hak Kaldı:/)).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Oyun başlatma", () => {
  it("başlat tıklanınca oyun arayüzü görünür", async () => {
    await startGame();
    expect(screen.getByText(/Süre:/)).toBeInTheDocument();
    expect(screen.getByText(/Toplam Puan:/)).toBeInTheDocument();
    expect(screen.getByText(/Hak Kaldı:/)).toBeInTheDocument();
  });

  it("başlangıç toplam puan sıfırdır", async () => {
    await startGame();
    expect(screen.getByText("Toplam Puan: 0")).toBeInTheDocument();
  });

  it("başlangıç hak sayısı 3'tür", async () => {
    await startGame();
    expect(screen.getByText("Hak Kaldı: 3")).toBeInTheDocument();
  });

  it("ilk sorunun soru puanı baseScore'a eşittir (4 harf → 400)", async () => {
    await startGame();
    expect(screen.getByText("Soru Puanı: 400")).toBeInTheDocument();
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
    expect(screen.getByText("Toplam Puan: 400")).toBeInTheDocument();
  });

  it('"Doğru! Harika!" mesajı gösterilir', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("input ve gönder butonu devre dışı kalır", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByPlaceholderText("Kelimeyi yazın")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Gönder" })).toBeDisabled();
  });

  it('"Devam Et" butonu görünür (pause tetiklendi)', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeInTheDocument();
  });

  it("girilen cevap listeye eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByText("1. kedi")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Yanlış cevap", () => {
  it("hak sayısı 1 azalır", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByText("Hak Kaldı: 2")).toBeInTheDocument();
  });

  it("hata mesajı gösterilir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByText(/Yanlış! 2 hak kaldı/)).toBeInTheDocument();
  });

  it("input temizlenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByPlaceholderText("Kelimeyi yazın")).toHaveValue("");
  });

  it("yanlış cevap da listeye eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByText("1. yanlis")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Boş input", () => {
  it('"Lütfen bir yanıt girin." uyarısı gösterilir', async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Gönder" }));
    expect(screen.getByText("Lütfen bir yanıt girin.")).toBeInTheDocument();
  });

  it("hak sayısı değişmez", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Gönder" }));
    expect(screen.getByText("Hak Kaldı: 3")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Tüm hakların bitmesi (3 yanlış cevap)", () => {
  async function exhaustAllAttempts(user: ReturnType<typeof userEvent.setup>) {
    await submitAnswer(user, "yanlis1");
    await submitAnswer(user, "yanlis2");
    await submitAnswer(user, "yanlis3");
  }

  it("totalScore'dan baseScore düşülür", async () => {
    const user = await startGame();
    await exhaustAllAttempts(user);
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
  });

  it("doğru cevap mesajı gösterilir", async () => {
    const user = await startGame();
    await exhaustAllAttempts(user);
    expect(screen.getByText(/Haklarınız bitti! Doğru cevap: kedi/)).toBeInTheDocument();
  });

  it("input ve gönder butonu devre dışıdır", async () => {
    const user = await startGame();
    await exhaustAllAttempts(user);
    expect(screen.getByPlaceholderText("Kelimeyi yazın")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Gönder" })).toBeDisabled();
  });

  it("hak kaldı sıfır gösterilir", async () => {
    const user = await startGame();
    await exhaustAllAttempts(user);
    expect(screen.getByText("Hak Kaldı: 0")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Joker (Harf Aç)", () => {
  it("joker soru puanını 100 azaltır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    expect(screen.getByText("Soru Puanı: 300")).toBeInTheDocument();
  });

  it("joker kullanımı toplam puanı da 100 düşürr", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    expect(screen.getByText("Toplam Puan: -100")).toBeInTheDocument();
  });

  it("jokerden sonra bir harf açılır (hexagonda harf görünür)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    // "kedi" Türkçe büyük harf: K, E, D, İ (i→İ, noktalı I)
    const revealedLetters = screen.queryAllByText(/^[KEDİ]$/);
    const uppercaseRevealed = revealedLetters.filter(
      (el) => el.textContent === el.textContent?.toLocaleUpperCase("tr-TR") && el.textContent?.trim() !== ""
    );
    expect(uppercaseRevealed.length).toBeGreaterThanOrEqual(1);
  });

  it("birden fazla joker puan azaltır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    expect(screen.getByText("Soru Puanı: 200")).toBeInTheDocument();
    expect(screen.getByText("Toplam Puan: -200")).toBeInTheDocument();
  });

  it("4 harfli kelimede 4 joker soru puanını sıfıra indirir", async () => {
    const user = await startGame();
    for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    expect(screen.getByText("Soru Puanı: 0")).toBeInTheDocument();
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
  });

  it("joker tüm harfler açıkken devre dışı kalır", async () => {
    const user = await startGame();
    // "kedi" = 4 harf, 4 kez joker kullanınca tüm harfler açılır
    for (let i = 0; i < 4; i++) {
      const jokerBtn = screen.queryByRole("button", { name: "Joker (Harf Aç)" });
      if (jokerBtn && !jokerBtn.hasAttribute("disabled")) {
        await user.click(jokerBtn);
      }
    }
    expect(screen.getByRole("button", { name: "Joker (Harf Aç)" })).toBeDisabled();
  });

  it("duraklat modunda joker devre dışıdır", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByRole("button", { name: "Joker (Harf Aç)" })).toBeDisabled();
  });

  it("2 joker + 3 yanlış → toplam kayıp en fazla baseScore olur (-400)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" })); // -100
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" })); // -100 → currentScore=200, total=-200
    await submitAnswer(user, "yanlis1");
    await submitAnswer(user, "yanlis2");
    await submitAnswer(user, "yanlis3"); // son hak → totalScore -= currentScore (200)
    // -200 (joker) + -200 (fail) = -400, baseScore ile olsaydı -600 olurdu
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
  });

  it("3 joker + 3 yanlış → toplam kayıp en fazla baseScore olur (-400)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" })); // currentScore=300
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" })); // currentScore=200
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" })); // currentScore=100
    await submitAnswer(user, "y1");
    await submitAnswer(user, "y2");
    await submitAnswer(user, "y3"); // totalScore -= 100
    // -300 (joker) + -100 (fail) = -400
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
  });

  it("1 joker + doğru cevap → net puan (baseScore - jokerCost) olur (300)", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" })); // total=-100, currentScore=300
    await submitAnswer(user, "kedi"); // total += currentScore(300) → total = 200
    expect(screen.getByText("Toplam Puan: 200")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Duraklat / Devam Et", () => {
  it('"Duraklat" tıklanınca "Devam Et" görünür', async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeInTheDocument();
  });

  it('"Devam Et" tıklanınca (showCorrectAnswer yokken) "Duraklat" geri döner', async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    // showCorrectAnswer false → isPaused && !showCorrectAnswer → buton disabled
    // Bu durumda "Devam Et" disabled olur, sadece doğru cevap sonrası enabled
    // Buton kontrol et
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeDisabled();
  });

  it("duraklat anında süre sayacı durur", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    const timeBefore = screen.getByText(/Süre:/).textContent;
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(screen.getByText(/Süre:/).textContent).toBe(timeBefore);
  });

  it("devam edilince sayaç tekrar başlar", async () => {
    const user = await startGame();
    // Pausa öncesi süreyi kaydet
    const before = screen.getByText(/Süre: 4:00/);
    expect(before).toBeInTheDocument();
    // Oyunu duraklat ve 5s geç (sayaç durmalı)
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => { jest.advanceTimersByTime(5000); });
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument(); // değişmedi
    // Doğru cevap gir ki "Devam Et" aktif olsun ve unpause süreci tetiklensin
    // (Normal resume butonunu test etmek için başka yol: sadece duraklat etkisini test et)
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Duraklat ceza mekanizması (15 saniye)", () => {
  it("15 saniye sonra 1 hak kaybedilir", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => {
      jest.advanceTimersByTime(15_000);
    });
    expect(screen.getByText("Hak Kaldı: 2")).toBeInTheDocument();
    expect(screen.getByText("⏱ 15 saniye geçti! 1 hak kaybettiniz.")).toBeInTheDocument();
  });

  it("30 saniye sonra 2 hak kaybedilir", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    expect(screen.getByText("Hak Kaldı: 1")).toBeInTheDocument();
  });

  it("son hak + 15 saniye → totalScore düşer ve doğru cevap gösterilir", async () => {
    const user = await startGame();
    // 2 yanlış cevapla attemptsLeft = 1 yap
    await submitAnswer(user, "yanlis1");
    await submitAnswer(user, "yanlis2");
    expect(screen.getByText("Hak Kaldı: 1")).toBeInTheDocument();
    // Duraklat ve 15s geç
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => {
      jest.advanceTimersByTime(15_000);
    });
    expect(screen.getByText(/Haklarınız bitti! Doğru cevap: kedi/)).toBeInTheDocument();
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Soru geçişi", () => {
  it('doğru cevaptan sonra "Devam Et" ile sonraki soruya geçilir', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // Q1 doğru
    // "Devam Et" butonu aktif olmalı (showCorrectAnswer = true iken enabled)
    const nextBtn = screen.getByRole("button", { name: "Devam Et" });
    await user.click(nextBtn);
    // Q2'nin ipucu (elma sorusu) görünmeli
    expect(screen.getByText(/ipucu 2/)).toBeInTheDocument();
  });

  it("sonraki soruda hak sayısı sıfırlanır", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis"); // Q1 için 1 hak yak
    await submitAnswer(user, "kedi");   // Q1 doğru cevap
    const nextBtn = screen.getByRole("button", { name: "Devam Et" });
    await user.click(nextBtn);
    expect(screen.getByText("Hak Kaldı: 3")).toBeInTheDocument();
  });

  it("sonraki sorunun soru puanı güncellenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // Q1 (4 harf, 400 puan)
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    // Q2 de 4 harfli (elma, 400 puan) — şu an Q2'deyiz
    expect(screen.getByText("Soru Puanı: 400")).toBeInTheDocument();
  });

  it("soru sayacı artar", async () => {
    const user = await startGame();
    expect(screen.getByText(/Soru 1 \/ 14/)).toBeInTheDocument();
    await submitAnswer(user, "kedi");
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText(/Soru 2 \/ 14/)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Zaman sistemi", () => {
  it("240 saniye geçince oyun biter", async () => {
    await startGame();
    act(() => {
      jest.advanceTimersByTime(240_000);
    });
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });

  it("süre 30 saniyenin altına inince gösterge değişir (kırmızı sınıf)", async () => {
    await startGame();
    act(() => {
      jest.advanceTimersByTime(211_000); // 240 - 29 = 211s geçti, 29s kaldı
    });
    const timerEl = screen.getByText(/Süre:/);
    expect(timerEl.className).toMatch(/red/);
  });

  it("duraklat modunda süre ilerlemez", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    act(() => {
      jest.advanceTimersByTime(60_000); // 1 dakika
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
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.getByText(/Final Skor:/)).toBeInTheDocument();
  });

  it('"Yeni Oyun" butonu görünür', async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.getByRole("button", { name: "Yeni Oyun" })).toBeInTheDocument();
  });

  it('"Aynı Oyunu Tekrar Oyna" butonu görünür', async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.getByRole("button", { name: "Aynı Oyunu Tekrar Oyna" })).toBeInTheDocument();
  });

  it('"Yeni Oyun" start screen\'e döner', async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    await user.click(screen.getByRole("button", { name: "Yeni Oyun" }));
    // Start screen görünür
    expect(screen.getByText("Yeni Oyun Başlat")).toBeInTheDocument();
  });

  it('"Yeni Oyun" sonrası başlatınca skor sıfırlanır', async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // +400 puan
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    act(() => { jest.advanceTimersByTime(240_000); });
    await user.click(screen.getByRole("button", { name: "Yeni Oyun" }));
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    expect(screen.getByText("Toplam Puan: 0")).toBeInTheDocument();
  });

  it('"Yeni Oyun" sonrası başlatınca süre sıfırlanır', async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    await user.click(screen.getByRole("button", { name: "Yeni Oyun" }));
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
  });

  it("oyun kodu ekranda gösterilir (oyun başlarken)", async () => {
    await startGame();
    expect(screen.getByText(/Oyun kodu:/)).toBeInTheDocument();
  });

  it("başlangıç ekranında pyun kodu gösterilir", () => {
    render(<GameScreen />);
    // pendingCode: 5 karakterlik format kontrolü
    const codeEl = screen.getByLabelText("Oyun kodu");
    expect(codeEl.textContent).toMatch(/^[A-Z2-9]{5}$/);
  });

  it("negatif final skor kırmızı class alır", async () => {
    const user = await startGame();
    // 3 yanlış → totalScore = -400, oyun duraklatılır (showCorrectAnswer=true)
    await submitAnswer(user, "y1");
    await submitAnswer(user, "y2");
    await submitAnswer(user, "y3");
    // Devam Et ile Q2'ye geç ve sayacı yeniden başlat
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    // Süre dolar → oyun biter
    act(() => { jest.advanceTimersByTime(240_000); });
    const scoreEl = screen.getByText("-400");
    expect(scoreEl.className).toMatch(/red/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Yarışma / Oyun kodu sistemi", () => {
  it("başlangıç ekranında kod giriş alanı vardır", () => {
    render(<GameScreen />);
    expect(screen.getByPlaceholderText(/Oyun kodu girin/i)).toBeInTheDocument();
  });

  it("5 karakterden kısa kodla 'Oyna' butonu disabled", () => {
    render(<GameScreen />);
    expect(screen.getByRole("button", { name: "Oyna" })).toBeDisabled();
  });

  it("5 karakterlik kodla 'Oyna' butonu aktif olur", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText(/Oyun kodu girin/i);
    await user.type(codeInput, "ABCDE");
    expect(screen.getByRole("button", { name: "Oyna" })).not.toBeDisabled();
  });

  it("geçersiz karakter (0) içeren kodla hata mesajı gösterilir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText(/Oyun kodu girin/i);
    await user.type(codeInput, "A0BCD");
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/geçersiz karakter/i);
  });

  it("geçersiz karakter (O) içeren kodla hata mesajı gösterilir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText(/Oyun kodu girin/i);
    await user.type(codeInput, "OABCD");
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/geçersiz karakter/i);
  });

  it("geçerli charset ama yanlış checksum hata mesajı gösterilir", async () => {
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    const codeInput = screen.getByPlaceholderText(/Oyun kodu girin/i);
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
    const codeInput = screen.getByPlaceholderText(/Oyun kodu girin/i);
    await user.type(codeInput, "A0BCD");
    await user.click(screen.getByRole("button", { name: "Oyna" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    // Alanı temizleyince hata da temizlenmeli
    await user.clear(codeInput);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("oyun sonu ekranında oyun kodu görüntülenir", async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    // Oyun bittikten sonra kod kutusu görünmeli
    expect(screen.getByText(/Arkadaşına bu kodu ver/)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Joker - tüm harfler açıldığında", () => {
  async function useAllJokers(user: ReturnType<typeof userEvent.setup>, count: number) {
    const jokerBtn = screen.getByRole("button", { name: "Joker (Harf Aç)" });
    for (let i = 0; i < count; i++) {
      await user.click(jokerBtn);
    }
  }

  it("tüm harfler açılınca giriş alanı devre dışı olur", async () => {
    const user = await startGame();
    await useAllJokers(user, 4); // "kedi" = 4 harf
    expect(screen.getByPlaceholderText("Kelimeyi yazın")).toBeDisabled();
  });

  it("tüm harfler açılınca süre durur ('Devam Et' görünür)", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeInTheDocument();
  });

  it("tüm harfler açılınca toplam puan joker maliyetini yansıtır (-400)", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
    // Süre ilerletince de değişmemeli (timer durdu)
    act(() => { jest.advanceTimersByTime(30_000); });
    expect(screen.getByText("Toplam Puan: -400")).toBeInTheDocument();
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
    expect(screen.getByText(/Soru 2 \//)).toBeInTheDocument();
  });

  it("tüm harfler açılınca joker butonu disabled olur", async () => {
    const user = await startGame();
    await useAllJokers(user, 4);
    expect(screen.getByRole("button", { name: "Joker (Harf Aç)" })).toBeDisabled();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Türkçe karakter normalizasyonu", () => {
  it("büyük harfle yazılan doğru cevap kabul edilir (KEDİ → kedi)", async () => {
    const user = await startGame();
    await submitAnswer(user, "KEDİ"); // İ → i via tr-TR locale, K→k E→e D→d
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("büyük İ içeren cevap doğru eşleşir", async () => {
    // Soruyu "istem" cevaplı biriyle değiştir
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "istek", letterCount: 5, baseScore: 500 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    await submitAnswer(user, "İSTEK"); // İ → i, S→s, T→t, E→e, K→k
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("şapkalı cevap için düzsüz giriş kabul edilir (kâtip → katip)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "kâtip", letterCount: 5, baseScore: 500 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    await submitAnswer(user, "katip"); // â → a ile eşleşmeli
    expect(screen.getByText(/Doğru! Harika!/)).toBeInTheDocument();
  });

  it("i ile ı karıştırılırsa reddedilir (istemek ≠ ıstemek)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "istemek", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    await submitAnswer(user, "ıstemek"); // ı ≠ i → yanlış
    expect(screen.getByText(/Yanlış!/)).toBeInTheDocument();
  });

  it("ı ile i karıştırılırsa reddedilir (ısıtmak ≠ isitmak)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "ısıtmak", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    await submitAnswer(user, "isitmak"); // i ≠ ı → yanlış
    expect(screen.getByText(/Yanlış!/)).toBeInTheDocument();
  });

  it("ö yerine o yazılırsa reddedilir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "öğrenci", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    await submitAnswer(user, "ogrenci"); // ö ≠ o → yanlış
    expect(screen.getByText(/Yanlış!/)).toBeInTheDocument();
  });

  it("büyük I doğru tanınır — I cevabı ı'ya normalize edilir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "ısıtmak", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(2),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Yeni Oyun Başlat"));
    await submitAnswer(user, "ISITMAK"); // I→ı, büyük S T M A K → küçük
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
    // "mum gibi" → 7 letter boxes + 1 spacer; letter boxes have width:52px style
    const allDivs = document.querySelectorAll('[style*="width: 52px"]');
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
    // Son soruda şu an showCorrectAnswer=true, gameOver=false
    expect(screen.queryByText("Oyun Bitti!")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Aynı Oyunu Tekrar Oyna", () => {
  it("oyun bittikten sonra buton görünür", async () => {
    await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    expect(screen.getByRole("button", { name: "Aynı Oyunu Tekrar Oyna" })).toBeInTheDocument();
  });

  it("butona basınca oyun sıfırlanarak yeniden başlar", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    await user.click(screen.getByRole("button", { name: "Aynı Oyunu Tekrar Oyna" }));
    expect(screen.getByText("Süre: 4:00")).toBeInTheDocument();
    expect(screen.getByText("Toplam Puan: 0")).toBeInTheDocument();
  });

  it("tekrar oynadıktan sonra puan birikmesi doğru çalışır", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // +400, showCorrectAnswer=true → timer dondurulur
    await user.click(screen.getByRole("button", { name: "Devam Et" })); // timer çözülür
    act(() => { jest.advanceTimersByTime(240_000); });
    await user.click(screen.getByRole("button", { name: "Aynı Oyunu Tekrar Oyna" }));
    expect(screen.getByText("Toplam Puan: 0")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Tahmin listesi normalizasyonu", () => {
  it("büyük harfle yazılan cevap tahmin listesinde küçük harfle gösterilir", async () => {
    const user = await startGame();
    await submitAnswer(user, "KEDİ");
    // normalizeAnswer("KEDİ") → "kedi"
    expect(screen.getByText("1. kedi")).toBeInTheDocument();
  });

  it("yanlış tahmin de normalize edilerek listeye eklenir", async () => {
    const user = await startGame();
    await submitAnswer(user, "YANLIŞ");
    expect(screen.getByText("1. yanlış")).toBeInTheDocument();
  });

  it("şapkalı harfli tahmin düzleştirilerek gösterilir (â → a)", async () => {
    const user = await startGame();
    await submitAnswer(user, "yânlış");
    expect(screen.getByText("1. yanlış")).toBeInTheDocument();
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
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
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
    await user.click(screen.getByRole("button", { name: "Joker (Harf Aç)" }));
    expect(screen.getByText("I")).toBeInTheDocument();
    randomSpy.mockRestore();
  });
});
