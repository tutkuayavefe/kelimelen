export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3 md:px-8">
        <span className="text-lg font-bold tracking-tight text-slate-900">Kelime Oyunu</span>
        <span className="hidden text-xs text-slate-400 sm:block">Türkçe kelime tahmin oyunu</span>
      </div>
    </header>
  );
}
