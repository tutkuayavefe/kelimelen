import Link from "next/link";

export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50 py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 text-center md:px-8">
        <p className="text-sm uppercase tracking-wider text-cyan-600">Yeni Türkçe kelime oyunu</p>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-5xl">
          Kelime Oyunu ile kelime becerilerini güçlendir
        </h1>
        <p className="mx-auto max-w-3xl text-base text-slate-600 sm:text-lg">
          Hızlı düşün, doğru tahmin et ve puan kazan. 6 harfli kelimeleri çözmek için strateji geliştir.
        </p>

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="#how-it-works"
            className="rounded-xl bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-indigo-700"
          >
            Start Game
          </Link>
          <a
            href="#contact"
            className="rounded-xl border border-indigo-200 bg-white px-8 py-3 text-base font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Learn More
          </a>
        </div>
      </div>
    </section>
  );
}
