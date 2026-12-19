'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ImportSection() {
  const router = useRouter();
  const [excel, setExcel] = useState<File | null>(null);
  const [images, setImages] = useState<FileList | null>(null);
  const [createFromImages, setCreateFromImages] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const body = new FormData();
      if (excel) body.append('excel', excel);
      if (images) {
        Array.from(images).forEach((file) => body.append('images', file));
      }
      body.append('createFromImages', createFromImages ? 'true' : 'false');

      const response = await fetch('/api/admin/import', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo importar');

      const extra = data.errors?.length ? ` Avisos: ${data.errors.join(' | ')}` : '';
      setMessage(`Importación lista. Creados: ${data.created}. Actualizados: ${data.updated}.${extra}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al importar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="admin-card p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-3xl">Importación masiva</h2>
          <p className="mt-2 text-sm text-[#6d6258]">
            Sube un archivo Excel de productos, varias imágenes o ambos. Las imágenes se guardan en la base de storage.
          </p>
        </div>
        <a href="/api/admin/import/template" className="btn-catalog shrink-0 px-5 py-2.5 text-sm">
          Descargar plantilla
        </a>
      </div>

      <div className="mt-6 rounded-3xl bg-[#f6f0e8] p-4 text-sm leading-6 text-[#6d6258]">
        La plantilla incluye una fila de ejemplo. Completa nombre, descripcion, categoria, precio, precioTexto, aroma,
        ocasion, tamano, material, imagen, destacado, visible, orden y slug. También se acepta un CSV con las mismas
        columnas.
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <label className="block text-sm">
          Archivo Excel
          <input
            className="mt-2 block"
            type="file"
            accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
            onChange={(e) => setExcel(e.target.files?.[0] ?? null)}
          />
        </label>
        <label className="block text-sm">
          Imágenes (varias a la vez)
          <input className="mt-2 block" type="file" accept="image/*" multiple onChange={(e) => setImages(e.target.files)} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={createFromImages} onChange={(e) => setCreateFromImages(e.target.checked)} />
          Crear un producto por cada imagen importada
        </label>
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Importando...' : 'Importar'}
        </button>
      </form>
    </section>
  );
}
