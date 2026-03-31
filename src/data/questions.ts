export interface Question {
  id: number;
  clue: string;
  answer: string;
  letterCount: number;
  baseScore: number;
}

export const questions: Question[] = [
  // 4 harfli sorular
  { id: 1, clue: "Evcil hayvan", answer: "kedi", letterCount: 4, baseScore: 400 },
  { id: 2, clue: "Meyve", answer: "elma", letterCount: 4, baseScore: 400 },

  // 5 harfli sorular
  { id: 3, clue: "Okunacak şey", answer: "kitap", letterCount: 5, baseScore: 500 },
  { id: 4, clue: "Deniz hayvanı", answer: "balık", letterCount: 5, baseScore: 500 },

  // 6 harfli sorular
  { id: 5, clue: "Sağlık mesleği", answer: "doktor", letterCount: 6, baseScore: 600 },
  { id: 6, clue: "Oyunculuk yapan kişi", answer: "oyuncu", letterCount: 6, baseScore: 600 },

  // 7 harfli sorular
  { id: 7, clue: "Kitap satan yer", answer: "kitapçı", letterCount: 7, baseScore: 700 },
  { id: 8, clue: "Pencere ters söyleniş", answer: "pencere", letterCount: 7, baseScore: 700 },

  // 8 harfli sorular
  { id: 9, clue: "Futbol oynayan kişi", answer: "futbolcu", letterCount: 8, baseScore: 800 },
  { id: 10, clue: "Müzik yapan kişi", answer: "müzisyen", letterCount: 8, baseScore: 800 },

  // 9 harfli sorular
  { id: 11, clue: "Ülke lideri", answer: "başkanlık", letterCount: 9, baseScore: 900 },
  { id: 12, clue: "Kitap saklayan yer", answer: "kütüphane", letterCount: 9, baseScore: 900 },

  // 10 harfli sorular
  { id: 13, clue: "Elektronik cihaz", answer: "televizyon", letterCount: 10, baseScore: 1000 },
  { id: 14, clue: "Bilgi işleyen makine", answer: "bilgisayar", letterCount: 10, baseScore: 1000 },
];