'use client';

import { useState } from 'react';
import Link from 'next/link';

type Props = {
  brandName: string;
};

const links = [
  { href: '/#eventos', label: 'Eventos' },
  { href: '/#pedido', label: 'Cómo pedir' },
  { href: '/#contacto', label: 'Contacto' },
];

export function SiteHeader({ brandName }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#e4d5c4] bg-[#f6f0e8]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <img src="/brand/logo.jpg" alt={brandName} className="h-12 w-12 shrink-0 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-none tracking-[0.12em] sm:text-xl sm:tracking-[0.18em]">{brandName}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#8c6d45]">Velas aromáticas</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-[#4d433b] hover:text-[#1a1612]">
              {link.label}
            </Link>
          ))}
          <Link href="/catalogo" className="btn-catalog px-5 py-2.5 text-sm">
            Ver catálogo
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link href="/catalogo" className="btn-catalog px-3 py-2 text-xs">
            Ver catálogo
          </Link>
          <button
            type="button"
            className="shrink-0 rounded-full border border-[#e4d5c4] px-3 py-2 text-sm"
            onClick={() => setOpen((value) => !value)}
            aria-label="Abrir menú"
          >
            Menú
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-[#e4d5c4] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/catalogo" onClick={() => setOpen(false)} className="text-sm">
              Catálogo
            </Link>
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-sm">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
