export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-sm text-slate-600 md:flex-row md:px-8">
        <span>© {new Date().getFullYear()} Kelime Oyunu</span>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-900">
            Gizlilik
          </a>
          <a href="#" className="hover:text-slate-900">
            Şartlar
          </a>
        </div>
      </div>
    </footer>
  );
}
