import Link from "next/link";

export default function Hero() {
  return (
    <section id="home" className="bg-gradient-to-br from-indigo-50 via-white to-cyan-50 py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-6 px-6 text-center md:px-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-cyan-600">Türkçe kelime oyunu</p>
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl md:text-5xl">
          Hızlı düşün, kelimeyi bul ve skorunu yükselt
        </h1>
        <p className="max-w-3xl text-base text-slate-600 sm:text-lg">
          Kelime Oyunu ile geleneksel tahmin oyununu modern bir tasarımda oyna. 60 saniye içinde doğru kelimeyi yorumla.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="#game"
            className="rounded-lg bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-700"
          >
            Oyunu Başlat
          </Link>
          <Link
            href="#how-it-works"
            className="rounded-lg border border-indigo-200 bg-white px-7 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            Nasıl Çalışır
          </Link>
        </div>
      </div>
    </section>
  );
}
