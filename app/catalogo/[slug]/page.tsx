import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { SiteHeader } from '@/components/landing/SiteHeader';
import { mapCatalogProduct, priceLabel } from '@/lib/catalog';
import { prisma } from '@/lib/prisma';
import { getSettingsMap, setting, whatsappUrl } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const settings = await getSettingsMap();
  const product = await prisma.product.findFirst({
    where: { slug, visible: true },
    include: { category: true },
  });

  if (!product) notFound();

  const mapped = mapCatalogProduct(product);
  const brandName = setting(settings, 'brandName');
  const phoneDisplay = setting(settings, 'phoneDisplay');
  const wa = whatsappUrl(setting(settings, 'phone'), setting(settings, 'whatsappMessage'));
  const details = [
    ['Categoría', mapped.categoryName],
    ['Aroma', mapped.aroma],
    ['Ocasión', mapped.ocasion],
    ['Tamaño', mapped.tamano],
    ['Material', mapped.material],
    ['Precio', priceLabel(mapped)],
  ].filter((item) => item[1]);

  return (
    <div className="landing-shell min-h-screen overflow-x-hidden">
      <SiteHeader brandName={brandName} />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
        <div className="overflow-hidden rounded-[32px] bg-[#efe6db]">
          <img src={mapped.imagenUrl} alt={mapped.nombre} className="aspect-[4/5] w-full object-cover" />
        </div>
        <div>
          <p className="section-kicker">{mapped.categoryName || 'Catálogo'}</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">{mapped.nombre}</h1>
          <p className="mt-4 text-lg font-semibold">{priceLabel(mapped)}</p>
          <p className="mt-4 leading-7 text-[#6d6258]">{mapped.descripcion}</p>
          <dl className="mt-8 grid gap-3">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-[#e4d5c4] py-3 text-sm">
                <dt className="text-[#6d6258]">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/catalogo" className="btn-catalog">
              Volver al catálogo
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter brandName={brandName} phoneDisplay={phoneDisplay} />
      <a href={wa} target="_blank" rel="noopener noreferrer" className="whatsapp-float">
        WhatsApp
      </a>
    </div>
  );
}
