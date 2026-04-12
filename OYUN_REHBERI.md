# Kelime Oyunu — Proje Rehberi

---

## 1. Teknoloji Yığını

| Katman | Teknoloji | Sürüm |
|---|---|---|
| Framework | Next.js | 16.2.0 |
| UI Kütüphanesi | React | 19.2.4 |
| Dil | TypeScript | 5.9.3 |
| Stil | Tailwind CSS | v4 |
| Linter | ESLint | v9 (eslint-config-next) |
| Font | Geist Sans + Geist Mono | Google Fonts (next/font) |
| CSS İşlemcisi | PostCSS | (@tailwindcss/postcss v4) |

**Uygulama dili:** Türkçe (`lang="tr"`)  
**Render stratejisi:** Büyük ölçüde Client Component (`"use client"`) — tüm oyun mantığı tarayıcıda çalışır.  
**Routing:** Next.js App Router (tek sayfa, `app/page.tsx`)

---

## 2. Proje Klasör Yapısı

```
app/
  layout.tsx        → Kök layout; metadata, font değişkenleri
  page.tsx          → Sayfa bileşenlerini sıraya dizer
  globals.css       → Global stiller (Tailwind direktifleri)

src/
  components/
    Navbar.tsx      → Sticky navigasyon; mobilde hamburger menü
    Hero.tsx        → Giriş bölümü; oyuna / "Nasıl Oynanır"a anchor linkler
    HowItWorks.tsx  → Kısa açıklama kutusu
    GameScreen.tsx  → Oyunun tüm state ve UI mantığı
    Footer.tsx      → Telif, gizlilik, şartlar linkleri

  data/
    questions.ts    → Question + WordEntry arayüzleri; generateQuestions()
    words/
      words4.ts … words10.ts   → Harf uzunluğuna göre ayrılmış kelime bankaları
      validate_words.py        → TDK API üzerinden kelime doğrulama scripti (geliştirme aracı)
```

---

## 3. Veri Modeli

```ts
interface WordEntry {
  clue: string;    // Sözlük tanımı / ipucu
  answer: string;  // Tahmin edilecek kelime (Türkçe, lowercase)
}

interface Question {
  id: number;
  clue: string;
  answer: string;
  letterCount: number;   // 4–10
  baseScore: number;     // letterCount × 100
}
```

Kelime bankası TDK sözlüğünden alınmıştır. `validate_words.py`, her kelimenin uzunluğunu ve TDK API'sindeki varlığını kontrol eder; boşluk / slash / harf dışı karakter içerenleri raporlar.

---

## 4. Oyun Nedir?

**Kelime Oyunu**, kullanıcıya verilen ipucuna (sözlük tanımına) bakarak gizli Türkçe kelimeyi tahmin etmesi gereken bir web oyunudur.
Kelimeler 4 ile 10 harf arasında değişir. Her oyun 14 sorudan oluşur ve toplam 4 dakika içinde bitirilmesi gerekir.

---

## 5. Oyun Mekanikleri ve Kurallar

### 5.1 Soru Seti Oluşturma
- Her oyun başladığında `generateQuestions()` çağrılır.
- 4, 5, 6, 7, 8, 9 ve 10 harfli olmak üzere **7 farklı kelime uzunluğu** bulunur.
- Her uzunluktan rastgele **2 soru** seçilir → toplam **14 soru**.
- Seçim Fisher-Yates shuffle algoritmasıyla yapılır; her oyun farklı soruları getirir.
- Oyun, sorular 4 harfliden başlayarak 10 harfliye doğru sıralanmış hâlde sunulur.

### 5.2 Puan Sistemi
- Her sorunun bir **baseScore** değeri vardır: `harf sayısı × 100`
  - 4 harf → 400 puan
  - 5 harf → 500 puan
  - 6 harf → 600 puan
  - 7 harf → 700 puan
  - 8 harf → 800 puan
  - 9 harf → 900 puan
  - 10 harf → 1000 puan
- Soru ekrana geldiğinde **currentScore = baseScore** ile başlar.
- Her joker kullanımı hem `currentScore`'u hem de `totalScore`'u 100 azaltır (zemin yoktur; negatife düşebilir).
- Doğru tahmin yapılırsa `totalScore += currentScore` (o anki soru puanı eklenir).
- Tüm haklar başarısız biterse `totalScore -= baseScore` (taban puan ceza olarak düşülür).
- Toplam puan **negatife** düşebilir.

### 5.3 Zaman Sistemi
- **Toplam süre: 240 saniye (4 dakika)**.
- Sayaç oyun başladığında geri saymaya başlar.
- Süre **30 saniyenin altına** indiğinde gösterge kırmızıya döner.
- Süre sıfırlanınca oyun anında biter (`gameOver = true`).
- Sayaç şu durumlarda **duraklar**: oyun duraklatıldığında (`isPaused = true`), `showCorrectAnswer = true` olduğunda veya oyun bittiğinde.

### 5.4 Hak Sistemi
- Her soru için **3 hak** verilir (`MAX_ATTEMPTS = 3`).
- Yanlış cevap gönderildiğinde hak 1 azalır, input temizlenir.
- Hak 1 kaldıyken yanlış cevap girilirse tüm haklar biter: `showCorrectAnswer = true`, oyun duraklar, `totalScore -= baseScore` uygulanır.
- Haklar sıfırlandığında giriş alanı ve gönder butonu devre dışı kalır.

### 5.5 Joker (Harf Aç)
- Turuncu "Joker (Harf Aç)" butonuna basılır.
- Henüz açılmamış harfler arasından **rastgele bir tanesi** açılır (hexagon şeklinde gösterilir).
- Joker kullanımı başına `currentScore -= 100` ve `totalScore -= 100` uygulanır; herhangi bir zemin (Math.max) yoktur, her ikisi de negatife düşebilir.
- **Bileşik kelimeler** (örn. `mum gibi`): boşluk pozisyonları baştan açık (`revealed = true`) sayılır ve joker bu pozisyonları seçemez; ekranda hexagon yerine ince yatay bir çizgi gösterilir.
- Joker şu durumlarda kullanılamaz: oyun duraklatılmışsa, `showCorrectAnswer` aktifse veya tüm (harf) pozisyonlar zaten açıksa.

### 5.6 Duraklat / Devam Et
- "Duraklat" butonuna basıldığında sayaç durur ve giriş devre dışına girmez; oyuncu cevap girebilir.
- Önemli: **Duraklat ceza mekanizması** — duraklama süresi 15 saniyeyi aşarsa (`PAUSE_TIMEOUT = 15`):
  - Haklar > 1 ise: 1 hak kaybedilir, uyarı mesajı gösterilir, duraklama sayacı sıfırlanır ve oyuncu tekrar cevap girebilir.
  - Hak = 1 ise: son hak da gider, doğru cevap gösterilir, `totalScore -= baseScore` uygulanır; 3 saniye sonra otomatik olarak sonraki soruya geçilir.
- "Devam Et" butonu normal bir duraksatmadan dönüşte sayacı yeniden çalıştırır.

### 5.7 Cevap Gönderimi
- Form submit veya enter tuşuyla cevap gönderilir.
- Boş giriş gönderilirse "Lütfen bir yanıt girin." uyarısı verilir, hak düşmez.
- Cevap karşılaştırması **Türkçe-duyarlı** biçimde normalize edilir (`toLocaleLowerCase("tr-TR")`):
  - `i` ve `ı` farklı harf sayılır; biri diğerinin yerine geçmez.
  - `I` → `ı`, `İ` → `i` olarak küçültülür (Türkçe locale kuralı).
  - Şapkalı harfler (`â`, `î`, `û`, `ê`, `ô`) kullanıcı tarafından şapkasız yazılırsa yine doğru kabul edilir; normalizasyon her iki tarafta da uygulanır.
- Girilen her cevap (doğru ya da yanlış) "Girilen Cevaplar" listesine eklenir.
- Doğru cevap girilirse: `showCorrectAnswer = true`, oyun duraklar, yeşil "Doğru! Harika!" mesajı gösterilir.
  - Oyuncu "Devam Et" butonuna basana kadar sonraki soruya geçilmez.

### 5.8 Soru Geçişi
- Doğru cevapta oyuncu "Devam Et" butonuna basarak bir sonraki soruya geçer.
- Haklar bittiğinde (son yanlış cevapta) oyun otomatik duraklar; oyuncu "Devam Et" ile geçebilir. Hak bitimi pause timeout'undan kaynaklanıyorsa geçiş **3 saniye sonra otomatik** gerçekleşir.
- Son soru tamamlandığında oyun biter.

### 5.9 Oyun Sonu
- Süre dolunca veya tüm sorular bitince `gameOver = true`.
- Ekranda "Oyun Bitti!" yazısı ve final skor gösterilir.
- Negatif skor kırmızı, pozitif skor yeşil renkte gösterilir.
- "Tekrar Oyna" butonu tüm state'i sıfırlar ve yeni bir soru seti oluşturur.

---

## 6. Edge Case'ler

| Durum | Davranış |
|---|---|
| Cevap boş gönderilirse | Uyarı verilir, hak düşmez |
| Büyük harfle yazılan cevap (`A`, `İ`, `I`, vb.) | `toLocaleLowerCase("tr-TR")` ile normalize edilir; `I`→`ı`, `İ`→`i` doğru çevrilir |
| `i` yerine `ı` (veya tersi) yazılırsa | **Yanlış** sayılır; bunlar Türkçe'de farklı harftir |
| `ö`, `ü`, `ş`, `ğ`, `ç` yerine `o`, `u`, `s`, `g`, `c` yazılırsa | **Yanlış** sayılır; bu karakterler normalize edilmez |
| Şapkalı harf gereken yerde (`â`, `î`, `û`) şapkasız yazılırsa | **Doğru** sayılır; normalizasyon her iki tarafta uygulanır |
| Joker currentScore / totalScore'u sıfırın altına düşürür mü? | **Evet**; herhangi bir zemin yok, her ikisi de negatife düşebilir |
| Joker tüm **harf** pozisyonları açıkken kullanılmaya çalışılırsa | Buton disabled olur (fonksiyona girilmez) |
| Bileşik kelimede ("mum gibi") boşluk pozisyonu nasıl gösterilir? | Hexagon değil, ince yatay çizgi (görsel ayırıcı) render edilir; joker bu pozisyonu seçemez |
| Harf kutusu gösteriminde `i` → büyük harf nasıl çevrilir? | `toLocaleUpperCase("tr-TR")` ile — `i` → `İ` (noktalı), `ı` → `I` (noktasız) |
| Duraklat + son hak + 15 saniye | `totalScore -= baseScore`, 3 sn sonra otomatik geçiş |
| Duraklat + 15 saniye + hak > 1 | 1 hak düşer, duraklama sayacı sıfırlanır, oyun duraklatılı kalmaya devam eder |
| "Devam Et" butonuna `showCorrectAnswer` olmadan basılırsa | Duraklatma sadece kaldırılır, soru değişmez |
| Son soruda doğru cevap verilirse | "Devam Et" yerine `gameOver` tetiklenir |
| Oyun yeniden başlatılırsa | Tüm state sıfırlanır (skor, süre, sorular, ipuçları, girdi, hak) |
| `currentQuestionIndex` değişmezken oyun yeniden başlatıldığında soru seti değişirse | `handleStartGame` içinde `revealed` ve `currentScore` yeni `questions[0]` ile eksplisit sıfırlanır |
| Toplam puan negatif olabilir mi? | Evet; yetersiz hak + ceza kombinasyonuyla negatife düşebilir |
| Timer `showCorrectAnswer` aktifken çalışır mı? | Hayır; `useEffect` bağımlılıkları arasında `showCorrectAnswer` kontrol edilir |

---

## 7. Bileşen Sorumluluğu Özeti

| Bileşen | Görev |
|---|---|
| `Navbar` | Sticky üst bar; mobil hamburger, anchor linkleri |
| `Hero` | Tanıtım metni; oyuna / nasıl oynanır bölümüne yönlendirme |
| `HowItWorks` | Kısa kural özeti (statik metin) |
| `GameScreen` | Tüm oyun state'i ve interaktif UI (tek "akıllı" bileşen) |
| `Footer` | Yıl, gizlilik ve şartlar linkleri |

---

## 8. Önemli Sabitler (`GameScreen.tsx`)

```ts
const TOTAL_TIME    = 240;  // Toplam oyun süresi (saniye)
const MAX_ATTEMPTS  = 3;    // Soru başına maksimum hak
const PAUSE_TIMEOUT = 15;   // Duraklama cezası için eşik (saniye)
```
