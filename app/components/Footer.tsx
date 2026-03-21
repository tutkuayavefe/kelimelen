export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-600 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} Kelime Oyunu. Tüm hakları saklıdır.</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-900">
            Privacy
          </a>
          <a href="#" className="hover:text-slate-900">
            Terms
          </a>
        </div>
      </div>
    </footer>
  );
}
