'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { priceLabel, productWhatsappUrl, type CatalogProduct } from '@/lib/catalog';

type Props = {
  products: CatalogProduct[];
  categories: { id: string; nombre: string }[];
  whatsappBase: string;
};

export function CatalogGrid({ products, categories, whatsappBase }: Props) {
  const [active, setActive] = useState('todos');

  const filtered = useMemo(() => {
    if (active === 'todos') return products;
    return products.filter((product) => product.categoryName === active);
  }, [active, products]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActive('todos')}
          className={`rounded-full px-4 py-2 text-sm ${active === 'todos' ? 'bg-[#1a1612] text-white' : 'border border-[#e4d5c4] bg-white'}`}
        >
          Todos
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setActive(category.nombre)}
            className={`rounded-full px-4 py-2 text-sm ${
              active === category.nombre ? 'bg-[#1a1612] text-white' : 'border border-[#e4d5c4] bg-white'
            }`}
          >
            {category.nombre}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#e4d5c4] bg-white p-8 text-[#6d6258]">
          Pronto publicaremos nuevas piezas en esta categoría. Escríbenos por WhatsApp para cotizar un diseño a medida.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-[28px] border border-[#e4d5c4] bg-[#fffdf9]">
              <Link href={`/catalogo/${product.slug}`} className="block aspect-[4/5] overflow-hidden bg-[#efe6db]">
                <img src={product.imagenUrl} alt={product.nombre} className="h-full w-full object-cover" />
              </Link>
              <div className="space-y-3 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#8c6d45]">
                  {product.categoryName || product.ocasion || 'Colección'}
                </p>
                <h3 className="font-display text-2xl leading-tight">
                  <Link href={`/catalogo/${product.slug}`}>{product.nombre}</Link>
                </h3>
                <p className="text-sm leading-6 text-[#6d6258]">{product.descripcion}</p>
                <div className="flex flex-wrap gap-2 text-xs text-[#6d6258]">
                  {product.aroma ? <span className="rounded-full bg-[#f6f0e8] px-3 py-1">Aroma: {product.aroma}</span> : null}
                  {product.tamano ? <span className="rounded-full bg-[#f6f0e8] px-3 py-1">{product.tamano}</span> : null}
                  {product.ocasion ? <span className="rounded-full bg-[#f6f0e8] px-3 py-1">{product.ocasion}</span> : null}
                </div>
                <div className="flex items-center justify-between gap-3 pt-2">
                  <p className="text-sm font-semibold">{priceLabel(product)}</p>
                  <div className="flex gap-2">
                    <Link href={`/catalogo/${product.slug}`} className="btn-ghost px-4 py-2 text-xs">
                      Detalles
                    </Link>
                    <a
                      href={productWhatsappUrl(whatsappBase, product.nombre)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      Pedir
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
