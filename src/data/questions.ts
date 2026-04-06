export interface Question {
  id: number;
  clue: string;
  answer: string;
  letterCount: number;
  baseScore: number;
}

interface WordEntry {
  clue: string;
  answer: string;
}

const wordBank: Record<number, WordEntry[]> = {
  4: [
    { clue: "Evcil hayvan", answer: "kedi" },
    { clue: "Kırmızı meyve", answer: "elma" },
    { clue: "Yemek yenilen mobilya", answer: "masa" },
    { clue: "Eve giriş noktası", answer: "kapı" },
    { clue: "Küçük beyaz hayvan", answer: "kuzu" },
    { clue: "Sert toprak parçası", answer: "kaya" },
    { clue: "Yapraklı bitki", answer: "ağaç" },
    { clue: "Küçük kemirgen", answer: "fare" },
    { clue: "Raylar üzerinde gider", answer: "tren" },
    { clue: "Denizde yüzen araç", answer: "gemi" },
    { clue: "Çölün gemisi", answer: "deve" },
    { clue: "Zamanı ölçer", answer: "saat" },
    { clue: "Günün karanlık yarısı", answer: "gece" },
    { clue: "Gökyüzünün rengi", answer: "mavi" },
  ],
  5: [
    { clue: "Okunacak şey", answer: "kitap" },
    { clue: "Suda yaşayan hayvan", answer: "balık" },
    { clue: "Dört tekerlekli taşıt", answer: "araba" },
    { clue: "Yazı yazma aleti", answer: "kalem" },
    { clue: "Eşya taşınan deri kap", answer: "çanta" },
    { clue: "Uçan şişirilmiş top", answer: "balon" },
    { clue: "Kıyısı kumsallı büyük su", answer: "deniz" },
    { clue: "Güzel kokulu bitki", answer: "çiçek" },
    { clue: "Gökyüzündeki sıcak yıldız", answer: "güneş" },
    { clue: "Zehirli sürüngen", answer: "yılan" },
    { clue: "Pencereyi örten bez", answer: "perde" },
    { clue: "Kereste levhası", answer: "tahta" },
  ],
  6: [
    { clue: "Sağlık mesleği", answer: "doktor" },
    { clue: "Sahnede rol yapan", answer: "oyuncu" },
    { clue: "Gözlere takılan optik araç", answer: "gözlük" },
    { clue: "Kelimelerin anlamını açıklayan kitap", answer: "sözlük" },
    { clue: "Havayı hareket ettiren güç", answer: "rüzgar" },
    { clue: "Uzun kulaklı hızlı hayvan", answer: "tavşan" },
    { clue: "Posta yoluyla gönderilen yazı", answer: "mektup" },
    { clue: "Yemek pişirilen oda", answer: "mutfak" },
    { clue: "Büyük yük taşıyan araç", answer: "kamyon" },
    { clue: "Günleri gösteren kağıt", answer: "takvim" },
    { clue: "Yüksekten düşen su", answer: "şelale" },
    { clue: "Kıskaçlı deniz hayvanı", answer: "yengeç" },
  ],
  7: [
    { clue: "Kitap satılan dükkân", answer: "kitapçı" },
    { clue: "Cama takılan şeffaf levha", answer: "pencere" },
    { clue: "Kanatlı zarif böcek", answer: "kelebek" },
    { clue: "Bir yerden bir yere gitme", answer: "seyahat" },
    { clue: "Ülkenin yönetim merkezi", answer: "başkent" },
    { clue: "Yoğun duygu durumu", answer: "heyecan" },
    { clue: "Alçak sesle konuşma", answer: "fısıltı" },
    { clue: "Hasta bakılan yer", answer: "hastane" },
    { clue: "Sarı papatya çiçeği", answer: "papatya" },
    { clue: "Rüzgarla uçurulan oyuncak", answer: "uçurtma" },
    { clue: "Yağmurdan koruyan araç", answer: "şemsiye" },
  ],
  8: [
    { clue: "Futbol oynayan sporcu", answer: "futbolcu" },
    { clue: "Müzik yapan sanatçı", answer: "müzisyen" },
    { clue: "Okullarda ders veren", answer: "öğretmen" },
    { clue: "İki tekerlekli araç", answer: "bisiklet" },
    { clue: "Köpüklü alkollü içecek", answer: "şampanya" },
    { clue: "Kakaodan yapılan tatlı", answer: "çikolata" },
    { clue: "Gözlemleyen kişi", answer: "gözlemci" },
    { clue: "Yeni fikirler üreten", answer: "yaratıcı" },
    { clue: "Fiyat konuşması", answer: "pazarlık" },
    { clue: "Bina tasarlayan meslek", answer: "mimarlık" },
  ],
  9: [
    { clue: "Devlet yönetim makamı", answer: "başkanlık" },
    { clue: "Kitap saklanan yer", answer: "kütüphane" },
    { clue: "Mağazadan ürün alma", answer: "alışveriş" },
    { clue: "Yiyecekleri soğuk tutan alet", answer: "buzdolabı" },
    { clue: "Haftanın ilk iş günü", answer: "pazartesi" },
    { clue: "Hafta sonu öncesi gün", answer: "cumartesi" },
    { clue: "Çok heyecanlı olan", answer: "heyecanlı" },
    { clue: "Beklenmedik karşılaşma", answer: "rastlantı" },
    { clue: "Güçlüklere dayanabilen", answer: "dayanıklı" },
    { clue: "Başkalarını anlayan", answer: "anlayışlı" },
  ],
  10: [
    { clue: "Ekrandan yayın izlenen cihaz", answer: "televizyon" },
    { clue: "Veri işleyen elektronik makine", answer: "bilgisayar" },
    { clue: "Dost canlısı ilişki", answer: "arkadaşlık" },
    { clue: "Yüksek öğretim kurumu", answer: "üniversite" },
    { clue: "Teknolojiyle ilgili olan", answer: "teknolojik" },
    { clue: "Millet duygusunu taşıyan", answer: "milliyetçi" },
    { clue: "Kavranması güç olan", answer: "anlaşılmaz" },
    { clue: "Her şeye hazır olan", answer: "hazırlıklı" },
  ],
};

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateQuestions(): Question[] {
  const questions: Question[] = [];
  let id = 1;

  for (let letterCount = 4; letterCount <= 10; letterCount++) {
    const pool = wordBank[letterCount];
    const picked = shuffle(pool).slice(0, 2);
    for (const entry of picked) {
      questions.push({
        id: id++,
        clue: entry.clue,
        answer: entry.answer,
        letterCount,
        baseScore: letterCount * 100,
      });
    }
  }

  return questions;
}