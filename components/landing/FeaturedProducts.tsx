import Link from 'next/link';
import { priceLabel, type CatalogProduct } from '@/lib/catalog';

type Props = {
  products: CatalogProduct[];
};

export function FeaturedProducts({ products }: Props) {
  if (products.length === 0) {
    return (
      <p className="rounded-3xl border border-[#e4d5c4] bg-white p-6 text-sm text-[#6d6258]">
        Pronto publicaremos las piezas principales. Mientras tanto puedes ver el catálogo completo.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product) => (
        <Link
          key={product.id}
          href={`/catalogo/${product.slug}`}
          className="overflow-hidden rounded-[20px] border border-[#e4d5c4] bg-[#fffdf9] sm:rounded-[24px]"
        >
          <div className="aspect-square overflow-hidden bg-[#efe6db] sm:aspect-[4/5]">
            <img src={product.imagenUrl} alt={product.nombre} className="h-full w-full object-cover" />
          </div>
          <div className="space-y-1 p-3 sm:space-y-2 sm:p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#8c6d45] sm:text-[11px]">
              {product.categoryName || 'Colección'}
            </p>
            <h3 className="font-display text-lg leading-tight sm:text-2xl">{product.nombre}</h3>
            <p className="text-xs font-semibold sm:text-sm">{priceLabel(product)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
