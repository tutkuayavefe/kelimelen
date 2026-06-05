import React from "react";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GameScreen from "../components/GameScreen";
import { generateQuestions } from "../data/questions";

// ─── Mock ────────────────────────────────────────────────────────────────────
jest.mock("../data/questions", () => ({
  generateQuestions: jest.fn(),
}));

const mockGenerateQuestions = generateQuestions as jest.MockedFunction<
  typeof generateQuestions
>;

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

// ─── Yardımcı ────────────────────────────────────────────────────────────────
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
describe("Mobil — Hex grid taşma koruması", () => {
  it("hex hücreler 44×50px boyutundadır (50×56'dan küçük → mobilde daha iyi sığar)", async () => {
    await startGame();
    const cells = document.querySelectorAll('[style*="width: 44px"]');
    expect(cells.length).toBeGreaterThan(0);
    cells.forEach((cell) => {
      expect((cell as HTMLElement).style.height).toBe("50px");
    });
  });

  it("hex grid flex-wrap kullanır (taşma yerine alt satıra geçer)", async () => {
    await startGame();
    const firstCell = document.querySelector('[style*="width: 44px"]');
    const gridContainer = firstCell?.parentElement;
    expect(gridContainer?.className).toContain("flex-wrap");
  });

  it("hex grid gap-2 kullanır (hücreler arası boşluk sıkıştırılmış)", async () => {
    await startGame();
    const firstCell = document.querySelector('[style*="width: 44px"]');
    const gridContainer = firstCell?.parentElement;
    expect(gridContainer?.className).toContain("gap-2");
  });

  it("4 harfli kelimede 4 hex hücre render edilir", async () => {
    await startGame(); // ilk soru: "kedi" = 4 harf
    const cells = document.querySelectorAll('[style*="width: 44px"]');
    expect(cells).toHaveLength(4);
  });

  it("7 harfli kelimede 7 hex hücre render edilir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "merhaba", letterCount: 7, baseScore: 700 },
      ...MOCK_QUESTIONS.slice(1),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    const cells = document.querySelectorAll('[style*="width: 44px"]');
    expect(cells).toHaveLength(7);
  });

  it("10 harfli kelimede 10 hex hücre render edilir (en uzun)", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "guzellikli", letterCount: 10, baseScore: 1000 },
      ...MOCK_QUESTIONS.slice(1),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    const cells = document.querySelectorAll('[style*="width: 44px"]');
    expect(cells).toHaveLength(10);
  });

  it("bileşik kelimede boşluk yerine ayırıcı element, harfler için hex hücre render edilir", async () => {
    mockGenerateQuestions.mockReturnValue([
      { id: 1, clue: "test", answer: "mum gibi", letterCount: 8, baseScore: 800 },
      ...MOCK_QUESTIONS.slice(1),
    ]);
    const user = userEvent.setup({ delay: null });
    render(<GameScreen />);
    await user.click(screen.getByText("Oyunu Başlat"));
    // "mum gibi" = 7 harf + 1 boşluk; hex hücreler sadece harfler için
    const cells = document.querySelectorAll('[style*="width: 44px"]');
    expect(cells).toHaveLength(7);
    expect(screen.getByLabelText("boşluk")).toBeInTheDocument();
  });

  it("hex grid bölümünün padding'i px-4'tür (ekstra boşluk yemiyor)", async () => {
    await startGame();
    const firstCell = document.querySelector('[style*="width: 44px"]');
    // hex hücre → grid div → section div (px-4 olan)
    const gridSection = firstCell?.parentElement?.parentElement;
    expect(gridSection?.className).toContain("px-4");
  });

  it("hex hücrenin clipPath'i altıgen şeklindedir", async () => {
    await startGame();
    const cell = document.querySelector('[style*="width: 44px"]') as HTMLElement;
    expect(cell.style.clipPath).toContain("polygon");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Mobil — Touch target boyutları (iOS için min 44px)", () => {
  it("cevap input py-3 class'ına sahiptir", async () => {
    await startGame();
    const input = screen.getByPlaceholderText("Kelimeyi yaz...");
    expect(input.className).toContain("py-3");
  });

  it("Gönder butonu py-3 class'ına sahiptir", async () => {
    await startGame();
    expect(screen.getByRole("button", { name: "Gönder" }).className).toContain("py-3");
  });

  it("Joker butonu py-3 class'ına sahiptir", async () => {
    await startGame();
    expect(screen.getByRole("button", { name: "Joker (−100p)" }).className).toContain("py-3");
  });

  it("Duraklat butonu py-3 class'ına sahiptir", async () => {
    await startGame();
    expect(screen.getByRole("button", { name: "Duraklat" }).className).toContain("py-3");
  });

  it("Bekleniyor butonu (duraklat sonrası) py-3 class'ına sahiptir", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByRole("button", { name: "Bekleniyor..." }).className).toContain("py-3");
  });

  it("Devam Et butonu py-3 class'ına sahiptir", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // doğru → showCorrectAnswer=true
    expect(screen.getByRole("button", { name: "Devam Et" }).className).toContain("py-3");
  });

  it("Oyunu Başlat butonu py-3.5 class'ına sahiptir", () => {
    render(<GameScreen />);
    expect(screen.getByText("Oyunu Başlat").className).toContain("py-3.5");
  });

  it("Oyun bitti — Tekrar Oyna butonu py-3 class'ına sahiptir", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Tekrar Oyna" }).className).toContain("py-3");
  });

  it("Oyun bitti — Yeni Oyun butonu py-3 class'ına sahiptir", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Yeni Oyun" }).className).toContain("py-3");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Mobil — Stats bar iki satır düzeni", () => {
  it("stats bar tam olarak 2 satır içerir (soru + badge'ler ayrı)", async () => {
    await startGame();
    const statsBar = document.querySelector(".space-y-2");
    expect(statsBar?.children).toHaveLength(2);
  });

  it("üst satır justify-between içerir (soru no ve kod iki uca yaslanır)", async () => {
    await startGame();
    const statsBar = document.querySelector(".space-y-2");
    const topRow = statsBar?.children[0] as HTMLElement;
    expect(topRow?.className).toContain("justify-between");
  });

  it("üst satır soru sayacını içerir", async () => {
    await startGame();
    const statsBar = document.querySelector(".space-y-2");
    const topRow = statsBar?.children[0];
    expect(topRow?.textContent).toContain("Soru 1/14");
  });

  it("alt satır flex-wrap içerir (badge'ler taşarsa alt satıra geçer)", async () => {
    await startGame();
    const statsBar = document.querySelector(".space-y-2");
    const badgeRow = statsBar?.children[1] as HTMLElement;
    expect(badgeRow?.className).toContain("flex-wrap");
  });

  it("alt satır gap-2 içerir (badge'ler arası boşluk)", async () => {
    await startGame();
    const statsBar = document.querySelector(".space-y-2");
    const badgeRow = statsBar?.children[1] as HTMLElement;
    expect(badgeRow?.className).toContain("gap-2");
  });

  it("alt satırda Süre, Puan, Soru badge'leri yer alır", async () => {
    await startGame();
    const statsBar = document.querySelector(".space-y-2");
    const badgeRow = statsBar?.children[1];
    expect(badgeRow?.textContent).toContain("Süre");
    expect(badgeRow?.textContent).toContain("Puan");
    expect(badgeRow?.textContent).toContain("Soru");
  });

  it("duraklat modunda alt satıra Cevap badge'i eklenir", async () => {
    const user = await startGame();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    const statsBar = document.querySelector(".space-y-2");
    const badgeRow = statsBar?.children[1];
    expect(badgeRow?.textContent).toContain("Cevap");
  });

  it("duraklat sona erince Cevap badge'i kaybolur", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi"); // doğru → isPaused değil, showCorrectAnswer
    // isPaused=false bu durumda, cevap badge'i görünmemeli
    const statsBar = document.querySelector(".space-y-2");
    const badgeRow = statsBar?.children[1];
    expect(badgeRow?.textContent).not.toContain("Cevap");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Mobil — Oyun bitti butonları tam genişlik", () => {
  it("buton container flex-col kullanır (mobilde dikey düzen)", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    const tekrarBtn = screen.getByRole("button", { name: "Tekrar Oyna" });
    const container = tekrarBtn.parentElement;
    expect(container?.className).toContain("flex-col");
  });

  it("buton container sm:flex-row içerir (geniş ekranda yatay düzen)", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    const tekrarBtn = screen.getByRole("button", { name: "Tekrar Oyna" });
    const container = tekrarBtn.parentElement;
    expect(container?.className).toContain("sm:flex-row");
  });

  it("Tekrar Oyna butonu w-full class'ına sahiptir (mobil tam genişlik)", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Tekrar Oyna" }).className).toContain("w-full");
  });

  it("Yeni Oyun butonu w-full class'ına sahiptir (mobil tam genişlik)", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Yeni Oyun" }).className).toContain("w-full");
  });

  it("Tekrar Oyna butonu sm:w-auto içerir (geniş ekranda otomatik genişlik)", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByRole("button", { name: "Tekrar Oyna" }).className).toContain("sm:w-auto");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Mobil — Kart bölümleri kompakt padding", () => {
  it("ipucu bölümü px-4 kullanır (fazla boşluk yok)", async () => {
    await startGame();
    const clue = screen.getByText(/ipucu 1/);
    const section = clue.parentElement;
    expect(section?.className).toContain("px-4");
  });

  it("input bölümü px-4 kullanır", async () => {
    await startGame();
    const form = screen.getByPlaceholderText("Kelimeyi yaz...").closest("form");
    const section = form?.parentElement;
    expect(section?.className).toContain("px-4");
  });

  it("aksiyon butonları bölümü px-4 kullanır", async () => {
    await startGame();
    const jokerBtn = screen.getByRole("button", { name: "Joker (−100p)" });
    const section = jokerBtn.parentElement;
    expect(section?.className).toContain("px-4");
  });

  it("başlangıç kartı mobil için p-5 kullanır", () => {
    render(<GameScreen />);
    const startBtn = screen.getByText("Oyunu Başlat");
    // Kart: p-5 sm:p-8 içeren div
    const card = startBtn.closest(".rounded-2xl");
    expect(card?.className).toContain("p-5");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("Mobil — Görünürlük (oyun sırasında)", () => {
  it("tüm kontroller (input, gönder, joker, duraklat) oyun başlayınca görünürdür", async () => {
    await startGame();
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).toBeVisible();
    expect(screen.getByRole("button", { name: "Gönder" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Joker (−100p)" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Duraklat" })).toBeVisible();
  });

  it("tüm badge'ler (Süre, Puan, Soru) oyun başlayınca görünürdür", async () => {
    await startGame();
    expect(screen.getByText(/Süre:/)).toBeVisible();
    expect(screen.getByText(/Puan:/)).toBeVisible();
    expect(screen.getByText(/Soru:/)).toBeVisible();
  });

  it("cevap süresi badge'i yalnızca duraklat modunda görünürdür", async () => {
    const user = await startGame();
    expect(screen.queryByText(/Cevap:/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByText(/Cevap:/)).toBeVisible();
  });

  it("doğru cevapta giriş ve gönder butonu devre dışı, devam et görünür", async () => {
    const user = await startGame();
    await submitAnswer(user, "kedi");
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Gönder" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Devam Et" })).toBeVisible();
  });

  it("yanlış cevapta giriş alanı hâlâ görünür ve aktiftir", async () => {
    const user = await startGame();
    await submitAnswer(user, "yanlis");
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).toBeVisible();
    expect(screen.getByPlaceholderText("Kelimeyi yaz...")).not.toBeDisabled();
  });

  it("başlangıç ekranında oyun kodu, başlat ve arkadaş kodu alanı görünürdür", () => {
    render(<GameScreen />);
    expect(screen.getByLabelText("Oyun kodu")).toBeVisible();
    expect(screen.getByText("Oyunu Başlat")).toBeVisible();
    expect(screen.getByPlaceholderText("A7X2K")).toBeVisible();
  });

  it("oyun bitti ekranında skor, tekrar oyna ve yeni oyun görünürdür", async () => {
    const user = await startGame();
    act(() => { jest.advanceTimersByTime(240_000); });
    act(() => { jest.advanceTimersByTime(20_000); });
    await user.click(screen.getByRole("button", { name: "Devam Et" }));
    expect(screen.getByText("Oyun Bitti!")).toBeVisible();
    expect(screen.getByRole("button", { name: "Tekrar Oyna" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Yeni Oyun" })).toBeVisible();
  });
});
