'use client';

import { useMemo, useState } from 'react';

type Product = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number | null;
  precioTexto: string | null;
  aroma: string | null;
  ocasion: string | null;
  tamano: string | null;
  material: string | null;
  imagenUrl: string;
  destacado: boolean;
  visible: boolean;
  sortOrder: number;
  categoryId: string | null;
  categoryName: string | null;
};

type ProductForm = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: string;
  precioTexto: string;
  aroma: string;
  ocasion: string;
  tamano: string;
  material: string;
  imagenUrl: string;
  destacado: boolean;
  visible: boolean;
  sortOrder: number;
  categoryId: string;
};

type Props = {
  products: Product[];
  categories: { id: string; nombre: string }[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canUpload: boolean;
  isPending: boolean;
  onSubmit: (form: {
    id?: string;
    nombre: string;
    descripcion: string;
    precio?: string;
    precioTexto?: string;
    aroma?: string;
    ocasion?: string;
    tamano?: string;
    material?: string;
    imagenUrl: string;
    destacado: boolean;
    visible: boolean;
    sortOrder: number;
    categoryId?: string;
  }) => Promise<boolean>;
  onDelete: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onCreateCategory: (nombre: string) => void;
};

const PAGE_SIZE = 8;

const emptyForm: ProductForm = {
  id: '',
  nombre: '',
  descripcion: '',
  precio: '',
  precioTexto: 'Cotizar por WhatsApp',
  aroma: '',
  ocasion: '',
  tamano: '',
  material: '',
  imagenUrl: '',
  destacado: false,
  visible: true,
  sortOrder: 1,
  categoryId: '',
};

function productToForm(product: Product): ProductForm {
  return {
    id: product.id,
    nombre: product.nombre,
    descripcion: product.descripcion,
    precio: product.precio != null ? String(product.precio) : '',
    precioTexto: product.precioTexto || '',
    aroma: product.aroma || '',
    ocasion: product.ocasion || '',
    tamano: product.tamano || '',
    material: product.material || '',
    imagenUrl: product.imagenUrl,
    destacado: product.destacado,
    visible: product.visible,
    sortOrder: product.sortOrder,
    categoryId: product.categoryId || '',
  };
}

export function CatalogSection({
  products,
  categories,
  canCreate,
  canUpdate,
  canDelete,
  canUpload,
  isPending,
  onSubmit,
  onDelete,
  onToggleVisibility,
  onCreateCategory,
}: Props) {
  const [mode, setMode] = useState<'list' | 'view' | 'form'>('list');
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [visibilityFilter, setVisibilityFilter] = useState('all');
  const [featuredFilter, setFeaturedFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.nombre.toLowerCase().includes(query) ||
        product.descripcion.toLowerCase().includes(query) ||
        (product.aroma || '').toLowerCase().includes(query) ||
        (product.ocasion || '').toLowerCase().includes(query) ||
        (product.categoryName || '').toLowerCase().includes(query);
      const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter;
      const matchesVisibility =
        visibilityFilter === 'all' ||
        (visibilityFilter === 'visible' && product.visible) ||
        (visibilityFilter === 'hidden' && !product.visible);
      const matchesFeatured =
        featuredFilter === 'all' ||
        (featuredFilter === 'featured' && product.destacado) ||
        (featuredFilter === 'normal' && !product.destacado);
      return matchesSearch && matchesCategory && matchesVisibility && matchesFeatured;
    });
  }, [products, search, categoryFilter, visibilityFilter, featuredFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function uploadFile(file: File) {
    setUploading(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo subir la imagen');
      setForm((current) => ({ ...current, imagenUrl: data.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir imagen');
    } finally {
      setUploading(false);
    }
  }

  function openCreate() {
    setForm(emptyForm);
    setViewing(null);
    setMode('form');
    setCreateMenuOpen(false);
    setShowCategoryForm(false);
  }

  function openEdit(product: Product) {
    setForm(productToForm(product));
    setViewing(null);
    setMode('form');
  }

  function openView(product: Product) {
    setViewing(product);
    setMode('view');
  }

  function backToList() {
    setMode('list');
    setViewing(null);
    setForm(emptyForm);
    setError('');
  }

  if (mode === 'view' && viewing) {
    return (
      <section className="admin-card p-4 sm:p-6">
        <button type="button" className="btn-ghost mb-6 w-full sm:w-auto" onClick={backToList}>
          Volver a la lista
        </button>
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <img src={viewing.imagenUrl} alt={viewing.nombre} className="aspect-square w-full rounded-3xl object-cover" />
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8c6d45]">{viewing.categoryName || 'Sin categoría'}</p>
            <h2 className="mt-2 break-words font-display text-3xl sm:text-4xl">{viewing.nombre}</h2>
            <p className="mt-3 text-sm leading-6 text-[#6d6258]">{viewing.descripcion}</p>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ['Precio', viewing.precioTexto || (viewing.precio != null ? String(viewing.precio) : 'Cotizar')],
                ['Aroma', viewing.aroma],
                ['Ocasión', viewing.ocasion],
                ['Tamaño', viewing.tamano],
                ['Material', viewing.material],
                ['Estado', viewing.visible ? 'Visible' : 'Desactivado'],
                ['Landing', viewing.destacado ? 'Destacado' : 'Normal'],
                ['Orden', String(viewing.sortOrder)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-[#f6f0e8] px-4 py-3">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#8c6d45]">{label}</dt>
                  <dd className="mt-1 text-sm">{value || '—'}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {canUpdate ? (
                <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => openEdit(viewing)}>
                  Editar
                </button>
              ) : null}
              {canUpdate ? (
                <button type="button" className="btn-ghost w-full sm:w-auto" onClick={() => onToggleVisibility(viewing.id)}>
                  {viewing.visible ? 'Desactivar' : 'Activar'}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (mode === 'form') {
    return (
      <section className="admin-card w-full p-4 sm:p-6">
        <button type="button" className="btn-ghost mb-6 w-full sm:w-auto" onClick={backToList}>
          Volver a la lista
        </button>
        <h2 className="font-display text-2xl sm:text-3xl">{form.id ? 'Editar producto' : 'Nuevo producto'}</h2>
        <form
          className="mt-6 grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!form.imagenUrl) {
              setError('Selecciona una imagen para el producto');
              return;
            }
            void onSubmit(form).then((ok) => {
              if (ok) backToList();
            });
          }}
        >
          <label className="min-w-0 text-sm">
            Nombre
            <input className="admin-input mt-2" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </label>
          <label className="min-w-0 text-sm">
            Categoría
            <select className="admin-input mt-2" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Sin categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0 text-sm md:col-span-2">
            Descripción
            <textarea
              className="admin-input mt-2 min-h-28"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              required
            />
          </label>
          <label className="min-w-0 text-sm">
            Precio numérico
            <input className="admin-input mt-2" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} placeholder="25000" />
          </label>
          <label className="min-w-0 text-sm">
            Precio visible
            <input className="admin-input mt-2" value={form.precioTexto} onChange={(e) => setForm({ ...form, precioTexto: e.target.value })} />
          </label>
          <label className="min-w-0 text-sm">
            Aroma
            <input className="admin-input mt-2" value={form.aroma} onChange={(e) => setForm({ ...form, aroma: e.target.value })} />
          </label>
          <label className="min-w-0 text-sm">
            Ocasión
            <input className="admin-input mt-2" value={form.ocasion} onChange={(e) => setForm({ ...form, ocasion: e.target.value })} />
          </label>
          <label className="min-w-0 text-sm">
            Tamaño
            <input className="admin-input mt-2" value={form.tamano} onChange={(e) => setForm({ ...form, tamano: e.target.value })} />
          </label>
          <label className="min-w-0 text-sm">
            Material
            <input className="admin-input mt-2" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />
          </label>
          <label className="min-w-0 text-sm">
            Orden
            <input
              className="admin-input mt-2"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            />
          </label>
          <div className="min-w-0 text-sm md:col-span-2">
            Imagen
            {canUpload ? (
              <input
                className="admin-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadFile(file);
                }}
              />
            ) : (
              <p className="mt-2 text-xs text-[#6d6258]">No tienes permiso para subir imágenes.</p>
            )}
            <span className="mt-2 block text-xs text-[#6d6258]">
              {uploading
                ? 'Subiendo imagen...'
                : form.imagenUrl
                  ? 'Puedes seleccionar otro archivo para reemplazar la imagen actual.'
                  : 'Selecciona un archivo JPG, PNG, WEBP o GIF.'}
            </span>
            {form.imagenUrl ? <img src={form.imagenUrl} alt="" className="mt-3 h-40 w-full max-w-xs rounded-2xl object-cover" /> : null}
          </div>
          <label className="flex min-w-0 items-center gap-2 text-sm">
            <input type="checkbox" checked={form.destacado} onChange={(e) => setForm({ ...form, destacado: e.target.checked })} />
            Destacado en la landing
          </label>
          <label className="flex min-w-0 items-center gap-2 text-sm">
            <input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} />
            Visible en el catálogo
          </label>
          {error ? <p className="text-sm text-rose-700 md:col-span-2">{error}</p> : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:col-span-2">
            <button type="button" className="btn-ghost w-full sm:w-auto" onClick={backToList}>
              Cancelar
            </button>
            <button type="submit" disabled={isPending || uploading} className="btn-primary w-full sm:w-auto">
              {form.id ? 'Actualizar producto' : 'Crear producto'}
            </button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-6">
      <section className="admin-card w-full p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl">Catálogo</h2>
            <p className="mt-2 text-sm text-[#6d6258]">Lista de productos con búsqueda, filtros y acciones de consulta, edición y estado.</p>
          </div>
          {canCreate ? (
            <div className="relative w-full lg:w-auto">
              <button type="button" className="btn-primary w-full lg:w-auto" onClick={() => setCreateMenuOpen((value) => !value)}>
                Crear
              </button>
              {createMenuOpen ? (
                <div className="absolute left-0 z-20 mt-2 w-full overflow-hidden rounded-2xl border border-[#e4d5c4] bg-white shadow-lg lg:left-auto lg:right-0 lg:w-56">
                  <button type="button" className="block w-full px-4 py-3 text-left text-sm hover:bg-[#f6f0e8]" onClick={openCreate}>
                    Nuevo producto
                  </button>
                  <button
                    type="button"
                    className="block w-full px-4 py-3 text-left text-sm hover:bg-[#f6f0e8]"
                    onClick={() => {
                      setShowCategoryForm(true);
                      setCreateMenuOpen(false);
                    }}
                  >
                    Nueva categoría
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {showCategoryForm && canCreate ? (
          <form
            className="mt-6 flex flex-col gap-3 rounded-3xl bg-[#f6f0e8] p-4 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              onCreateCategory(categoryName);
              setCategoryName('');
              setShowCategoryForm(false);
            }}
          >
            <input
              className="admin-input"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Ej. Recuerdos corporativos"
              required
            />
            <button className="btn-primary w-full sm:w-auto" type="submit" disabled={isPending}>
              Guardar categoría
            </button>
            <button className="btn-ghost w-full sm:w-auto" type="button" onClick={() => setShowCategoryForm(false)}>
              Cancelar
            </button>
          </form>
        ) : null}

        <div className="mt-6 grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <input
            className="admin-input"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, aroma u ocasión"
          />
          <select
            className="admin-input"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.nombre}
              </option>
            ))}
          </select>
          <select
            className="admin-input"
            value={visibilityFilter}
            onChange={(e) => {
              setVisibilityFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todos los estados</option>
            <option value="visible">Visibles</option>
            <option value="hidden">Desactivados</option>
          </select>
          <select
            className="admin-input"
            value={featuredFilter}
            onChange={(e) => {
              setFeaturedFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Destacados y normales</option>
            <option value="featured">Solo destacados</option>
            <option value="normal">Solo normales</option>
          </select>
        </div>

        <div className="mt-6 space-y-3 md:hidden">
          {pageItems.length === 0 ? (
            <p className="rounded-3xl bg-[#f6f0e8] px-4 py-6 text-sm text-[#6d6258]">
              No hay productos que coincidan con la búsqueda o los filtros.
            </p>
          ) : (
            pageItems.map((product) => (
              <article key={product.id} className="rounded-3xl border border-[#e4d5c4] bg-[#fffaf4] p-4">
                <div className="flex items-start gap-3">
                  <img src={product.imagenUrl} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0">
                    <p className="break-words font-medium">{product.nombre}</p>
                    <p className="mt-1 text-xs text-[#6d6258]">{product.precioTexto || 'Cotizar por WhatsApp'}</p>
                    <p className="mt-1 text-xs text-[#6d6258]">{product.categoryName || 'Sin categoría'}</p>
                    <p className="mt-1 text-xs text-[#8c6d45]">
                      {product.visible ? 'Visible' : 'Desactivado'} · {product.destacado ? 'Destacado' : 'Normal'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => openView(product)}>
                    Ver
                  </button>
                  {canUpdate ? (
                    <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => openEdit(product)}>
                      Editar
                    </button>
                  ) : null}
                  {canUpdate ? (
                    <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => onToggleVisibility(product.id)}>
                      {product.visible ? 'Desactivar' : 'Activar'}
                    </button>
                  ) : null}
                  {canDelete ? (
                    <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => onDelete(product.id)}>
                      Borrar
                    </button>
                  ) : null}
                </div>
              </article>
            ))
          )}
        </div>

        <div className="mt-6 hidden max-w-full overflow-x-auto md:block">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e4d5c4] text-xs uppercase tracking-[0.16em] text-[#8c6d45]">
                <th className="px-3 py-3">Producto</th>
                <th className="px-3 py-3">Categoría</th>
                <th className="px-3 py-3">Estado</th>
                <th className="px-3 py-3">Landing</th>
                <th className="px-3 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-[#6d6258]">
                    No hay productos que coincidan con la búsqueda o los filtros.
                  </td>
                </tr>
              ) : (
                pageItems.map((product) => (
                  <tr key={product.id} className="border-b border-[#efe6db]">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.imagenUrl} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                        <div>
                          <p className="font-medium">{product.nombre}</p>
                          <p className="text-xs text-[#6d6258]">{product.precioTexto || 'Cotizar por WhatsApp'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4">{product.categoryName || 'Sin categoría'}</td>
                    <td className="px-3 py-4">{product.visible ? 'Visible' : 'Desactivado'}</td>
                    <td className="px-3 py-4">{product.destacado ? 'Destacado' : 'Normal'}</td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => openView(product)}>
                          Ver
                        </button>
                        {canUpdate ? (
                          <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => openEdit(product)}>
                            Editar
                          </button>
                        ) : null}
                        {canUpdate ? (
                          <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => onToggleVisibility(product.id)}>
                            {product.visible ? 'Desactivar' : 'Activar'}
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => onDelete(product.id)}>
                            Borrar
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#6d6258]">
            {filtered.length} producto{filtered.length === 1 ? '' : 's'} · página {currentPage} de {totalPages}
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost px-4 py-2 text-sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
              Anterior
            </button>
            <button
              type="button"
              className="btn-ghost px-4 py-2 text-sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
