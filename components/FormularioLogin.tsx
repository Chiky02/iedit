'use client';

import { useState } from 'react';
import { loginAction } from '@/app/actions';
import { useRouter } from 'next/navigation';

export function FormularioLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const result = await loginAction(email, password);
      if (result.error) {
        setError(result.error);
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f0e8] px-4 py-12">
      <div className="w-full max-w-md rounded-[32px] border border-[#e4d5c4] bg-[#fffdf9] p-8">
        <div className="text-center">
          <img src="/brand/logo.jpg" alt="Aroma Moments" className="mx-auto h-20 w-20 rounded-full object-cover" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.32em] text-[#8c6d45]">Aroma Moments</p>
          <h1 className="mt-3 font-display text-4xl">Ingreso administrador</h1>
          <p className="mt-2 text-sm text-[#6d6258]">Gestiona catálogo, imágenes, contacto y permisos.</p>
        </div>

        <form method="post" onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Correo electrónico
            </label>
            <input id="email" name="email" type="email" required className="admin-input mt-2" placeholder="admin@aromamoments.com" />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium">
              Contraseña
            </label>
            <input id="password" name="password" type="password" required className="admin-input mt-2" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? 'Enviando...' : 'Iniciar sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}
