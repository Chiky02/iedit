export type CatalogProduct = {
  id: string;
  slug: string;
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
  categoryName: string | null;
};

export function priceLabel(product: Pick<CatalogProduct, 'precio' | 'precioTexto'>) {
  if (product.precioTexto) return product.precioTexto;
  if (product.precio != null) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(
      product.precio
    );
  }
  return 'Cotizar por WhatsApp';
}

export function productWhatsappUrl(whatsappBase: string, productName: string) {
  return `${whatsappBase.split('?')[0]}?text=${encodeURIComponent(`Hola, quiero información sobre ${productName}.`)}`;
}

export function mapCatalogProduct(product: {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  precio: { toString(): string } | number | null;
  precioTexto: string | null;
  aroma: string | null;
  ocasion: string | null;
  tamano: string | null;
  material: string | null;
  imagenUrl: string;
  destacado: boolean;
  category?: { nombre: string } | null;
}): CatalogProduct {
  return {
    id: product.id,
    slug: product.slug,
    nombre: product.nombre,
    descripcion: product.descripcion,
    precio: product.precio != null ? Number(product.precio) : null,
    precioTexto: product.precioTexto,
    aroma: product.aroma,
    ocasion: product.ocasion,
    tamano: product.tamano,
    material: product.material,
    imagenUrl: product.imagenUrl,
    destacado: product.destacado,
    categoryName: product.category?.nombre ?? null,
  };
}
