import { CatalogGrid } from '@/components/landing/CatalogGrid';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { SiteHeader } from '@/components/landing/SiteHeader';
import { mapCatalogProduct } from '@/lib/catalog';
import { prisma } from '@/lib/prisma';
import { getSettingsMap, setting, whatsappUrl } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Catálogo | Aroma Moments',
  description: 'Catálogo completo de velas aromáticas, recuerdos y detalles para eventos.',
};

export default async function CatalogPage() {
  const settings = await getSettingsMap();
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { visible: true },
      include: { category: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  const brandName = setting(settings, 'brandName');
  const phoneDisplay = setting(settings, 'phoneDisplay');
  const wa = whatsappUrl(setting(settings, 'phone'), setting(settings, 'whatsappMessage'));

  return (
    <div className="landing-shell min-h-screen overflow-x-hidden">
      <SiteHeader brandName={brandName} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">Catálogo completo</p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl">Todas las piezas</h1>
            <p className="mt-3 max-w-2xl text-[#6d6258]">
              Revisa cada diseño con su aroma, ocasión, tamaño y material. Si quieres una versión personalizada, escríbenos por WhatsApp.
            </p>
          </div>
          <a href="/api/catalogo/pdf" className="btn-catalog shrink-0">
            Descargar catálogo PDF
          </a>
        </div>
        <div className="mt-10">
          <CatalogGrid
            products={products.map(mapCatalogProduct)}
            categories={categories.map((category) => ({ id: category.id, nombre: category.nombre }))}
            whatsappBase={wa}
          />
        </div>
      </main>
      <SiteFooter brandName={brandName} phoneDisplay={phoneDisplay} />
      <a href={wa} target="_blank" rel="noopener noreferrer" className="whatsapp-float">
        WhatsApp
      </a>
    </div>
  );
}
