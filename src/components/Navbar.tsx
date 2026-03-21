"use client";

import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-8">
        <Link href="#home" className="text-xl font-bold tracking-tight text-slate-900">
          Kelime Oyunu
        </Link>

        <button
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center rounded-md border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <nav
          className={`absolute left-0 right-0 top-full z-40 bg-white px-6 pb-4 pt-2 shadow-md transition-all duration-200 md:static md:shadow-none md:bg-transparent md:p-0 ${
            open ? "block" : "hidden"
          } md:block`}
        >
          <ul className="space-y-2 text-center md:flex md:space-y-0 md:space-x-6 md:text-left">
            <li>
              <Link href="#home" className="text-sm font-medium text-slate-700 hover:text-indigo-600" onClick={() => setOpen(false)}>
                Ana Sayfa
              </Link>
            </li>
            <li>
              <Link href="#how-it-works" className="text-sm font-medium text-slate-700 hover:text-indigo-600" onClick={() => setOpen(false)}>
                Nasıl Oynanır
              </Link>
            </li>
            <li>
              <Link href="#game" className="text-sm font-medium text-slate-700 hover:text-indigo-600" onClick={() => setOpen(false)}>
                Oyna
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
