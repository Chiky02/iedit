'use client';

import { useState } from 'react';
import Link from 'next/link';

export type AdminSection = 'catalogo' | 'importar' | 'contenido' | 'usuarios' | 'roles';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  allowedSections: AdminSection[];
}

export function AdminSidebar({ activeSection, onSectionChange, allowedSections }: AdminSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'catalogo', label: 'Catálogo', section: 'catalogo' as const },
    { id: 'importar', label: 'Importación masiva', section: 'importar' as const },
    { id: 'contenido', label: 'Contenido y contacto', section: 'contenido' as const },
    { id: 'usuarios', label: 'Usuarios', section: 'usuarios' as const },
    { id: 'roles', label: 'Roles y permisos', section: 'roles' as const },
  ].filter((item) => allowedSections.includes(item.section));

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 rounded-full bg-[#1a1612] p-3 text-white lg:hidden"
        aria-label="Abrir menú"
      >
        Menú
      </button>

      {isOpen ? <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setIsOpen(false)} /> : null}

      <aside
        className={`fixed left-0 top-0 z-50 h-full w-64 transform bg-[#1a1612] text-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-white/10 p-6">
          <img src="/brand/logo.jpg" alt="Aroma Moments" className="h-12 w-12 rounded-full object-cover" />
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#d7bc97]">Aroma Moments</p>
            <p className="text-sm text-white/80">Panel admin</p>
          </div>
        </div>

        <nav className="px-4 py-6">
          <Link href="/" className="mb-6 flex rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/10">
            Ver landing
          </Link>
          <div className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onSectionChange(item.section);
                  setIsOpen(false);
                }}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
                  activeSection === item.section ? 'bg-[#b8956a] text-[#1a1612]' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="absolute bottom-0 w-full border-t border-white/10 p-4">
          <a href="/admin/logout" className="flex rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/10">
            Cerrar sesión
          </a>
        </div>
      </aside>
    </>
  );
}
