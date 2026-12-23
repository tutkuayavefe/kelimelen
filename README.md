# Kelimelen

[Oyunu aç](https://kelimelen.vercel.app/) · [Test sonuçları](https://github.com/tutkuayavefe/kelimelen/actions)

İpuçlarından Türkçe kelimeleri bul. Aynı oyun kodunu paylaşan oyuncular aynı 14 soruyu aynı sırayla görür.

## Nasıl oynanır?

- 4 ile 10 harf arasındaki her uzunluktan iki soru gelir. Ana süre 4 dakikadır.
- Her kapalı harf 100 puan değerindedir. Joker bir harfi açar ve kazanılabilecek puanı 100 azaltır.
- Cevap modunda ana süre durur. 20 saniye içinde birden fazla tahmin yapabilirsin. Doğru cevap kalan soru puanını kazandırır. Süre dolarsa aynı miktar toplamdan düşülür.
- Ana süre bittiğinde son soru için 20 saniyelik cevap hakkın kalır.
- Şapkalı harfleri şapkasız yazabilirsin. Türkçedeki i ve ı ayrımı korunur.

## Geliştirme

Node.js 22 ile `npm ci` ve ardından `npm run dev` çalıştır. Uygulama http://localhost:3000 adresinde açılır.

## Kontroller

```sh
npm test -- --ci --runInBand --coverage
npm run lint
npx --no-install tsc --noEmit
npm run build
```

Oyun kodları ve soru seçimi için src/lib ve src/data, ekran davranışları için src/components/GameScreen.tsx dosyasına bak. Eski OYUN_REHBERI.md içindeki üç hak ve 15 saniye kuralları mevcut sürümü yansıtmıyor.
