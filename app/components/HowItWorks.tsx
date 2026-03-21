const steps = [
  {
    title: "Kelime Tahmini",
    description: "Ekrana getirilen harfleri kullanarak 6 harfli bir kelime tahmin et.",
  },
  {
    title: "Geri Bildirim Al",
    description: "Her tahminde harflerin doğru, yanlış yer veya eksik olduğunu gör.",
  },
  {
    title: "Doğru Çözüm",
    description: "En az denemeyle doğru kelimeyi bul ve skorunu yükselt.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20 md:px-8">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Oyun nasıl oynanır?</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
          Kelime Oyunu, hızlı düşünmeyi teşvik eder. Her tahmin size ipuçları verir ve doğru kelimeyi bulmak için strateji kurarsınız.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => (
          <article
            key={step.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <h3 className="mb-2 text-xl font-semibold text-slate-900">{step.title}</h3>
            <p className="text-sm text-slate-600">{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
