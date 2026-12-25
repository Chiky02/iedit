import Link from 'next/link';
import { FeaturedProducts } from '@/components/landing/FeaturedProducts';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { SiteHeader } from '@/components/landing/SiteHeader';
import { mapCatalogProduct } from '@/lib/catalog';
import { prisma } from '@/lib/prisma';
import { getSettingsMap, setting, whatsappUrl } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const settings = await getSettingsMap();
  const products = await prisma.product.findMany({
    where: { visible: true },
    include: { category: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });

  const brandName = setting(settings, 'brandName');
  const phoneDisplay = setting(settings, 'phoneDisplay');
  const wa = whatsappUrl(setting(settings, 'phone'), setting(settings, 'whatsappMessage'));
  const mapped = products.map(mapCatalogProduct);
  const featured = mapped.filter((product) => product.destacado).slice(0, 4);
  const homeProducts = featured.length > 0 ? featured : mapped.slice(0, 4);

  return (
    <div className="landing-shell min-h-screen overflow-x-hidden">
      <SiteHeader brandName={brandName} />

      <main>
        <section id="inicio" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="min-w-0">
            <p className="section-kicker">Aroma Moments</p>
            <h1 className="mt-4 max-w-xl font-display text-4xl leading-[0.95] sm:text-5xl lg:text-6xl">{setting(settings, 'heroTitle')}</h1>
            <div className="gold-line mt-6" />
            <p className="mt-6 max-w-xl text-base leading-7 text-[#6d6258] sm:text-lg">{setting(settings, 'heroText')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="btn-catalog">
                Ver catálogo
              </Link>
            </div>
            <p className="mt-6 text-sm text-[#6d6258]">
              Atención directa: <strong className="text-[#1a1612]">{phoneDisplay}</strong>
            </p>
          </div>
          <div className="relative">
            <img
              src={homeProducts[0]?.imagenUrl || '/brand/logo.jpg'}
              alt={homeProducts[0]?.nombre || brandName}
              className="mx-auto aspect-[4/5] w-full max-w-md rounded-[32px] object-cover shadow-[0_30px_80px_rgba(26,22,18,0.08)]"
            />
          </div>
        </section>

        <section className="border-y border-[#e4d5c4] bg-[#fffaf4]">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
            {[
              ['Personalizados', 'Nombres, colores y empaque según tu celebración.'],
              ['Hechos a mano', 'Piezas cuidadas para regalar y conservar el momento.'],
              ['Pedido fácil', `Cotiza y confirma por WhatsApp al ${phoneDisplay}.`],
            ].map(([title, text]) => (
              <div key={title}>
                <h2 className="font-display text-2xl">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#6d6258]">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="catalogo" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">Colección principal</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl">Piezas para regalar y celebrar</h2>
              <p className="mt-3 max-w-2xl text-sm text-[#6d6258] sm:text-base">
                Una selección de los detalles más pedidos. El catálogo completo, con aromas, tamaños y materiales, está en su propia página.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:items-end">
              <Link href="/catalogo" className="btn-catalog">
                Ver catálogo completo
              </Link>
              <a href="/api/catalogo/pdf" className="btn-ghost px-5 py-2.5 text-sm">
                Descargar catálogo PDF
              </a>
            </div>
          </div>
          <div className="mt-8">
            <FeaturedProducts products={homeProducts} />
          </div>
        </section>

        <section id="eventos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="section-kicker">Eventos y empresas</p>
              <h2 className="mt-3 font-display text-4xl">{setting(settings, 'aboutTitle')}</h2>
              <p className="mt-4 leading-7 text-[#6d6258]">{setting(settings, 'aboutText')}</p>
              <p className="mt-4 leading-7 text-[#6d6258]">{setting(settings, 'customOrdersText')}</p>
            </div>
            <div className="grid gap-4">
              {[
                ['Baby showers y bautizos', 'Recuerdos con nombre, fecha y paleta de color.'],
                ['Matrimonios y grados', 'Detalles elegantes para mesas, invitados y anfitriones.'],
                ['Regalos corporativos', setting(settings, 'minOrderEvents')],
                ['Temporadas', 'Colecciones especiales como Navidad y fechas familiares.'],
              ].map(([title, text]) => (
                <div key={title} className="rounded-[24px] border border-[#e4d5c4] bg-[#fffdf9] p-5">
                  <h3 className="font-display text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#6d6258]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pedido" className="border-y border-[#e4d5c4] bg-[#fffaf4]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="section-kicker">Cómo pedir</p>
            <h2 className="mt-3 font-display text-4xl">Tres pasos para confirmar tu detalle</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                ['1. Elige o describe', 'Mira el catálogo o cuéntanos la ocasión, cantidad y colores.'],
                ['2. Cotiza por WhatsApp', `Escríbenos al ${phoneDisplay} y te confirmamos diseño, valor y tiempos.`],
                ['3. Recibe tu pedido', setting(settings, 'shippingInfo')],
              ].map(([title, text]) => (
                <div key={title} className="rounded-[24px] border border-[#e4d5c4] bg-white p-6">
                  <h3 className="font-display text-2xl">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#6d6258]">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="rounded-[24px] border border-[#e4d5c4] bg-white p-6">
                <h3 className="font-display text-2xl">Tiempos y materiales</h3>
                <p className="mt-3 text-sm leading-6 text-[#6d6258]">{setting(settings, 'leadTime')}</p>
                <p className="mt-3 text-sm leading-6 text-[#6d6258]">{setting(settings, 'materials')}</p>
              </div>
              <div className="rounded-[24px] border border-[#e4d5c4] bg-white p-6">
                <h3 className="font-display text-2xl">Pago y cuidado</h3>
                <p className="mt-3 text-sm leading-6 text-[#6d6258]">{setting(settings, 'paymentMethods')}</p>
                <p className="mt-3 text-sm leading-6 text-[#6d6258]">{setting(settings, 'careInstructions')}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="section-kicker">Preguntas frecuentes</p>
          <h2 className="mt-3 font-display text-4xl">Lo que más nos consultan</h2>
          <div className="mt-8 grid gap-4">
            {[
              ['¿Puedo personalizar un recuerdo?', setting(settings, 'customOrdersText')],
              ['¿Hacen envíos?', setting(settings, 'shippingInfo')],
              ['¿Con cuánto tiempo debo pedir?', setting(settings, 'leadTime')],
              ['¿Cómo se cuida una vela aromática?', setting(settings, 'careInstructions')],
            ].map(([question, answer]) => (
              <details key={question} className="rounded-[24px] border border-[#e4d5c4] bg-[#fffdf9] p-5">
                <summary className="cursor-pointer font-medium">{question}</summary>
                <p className="mt-3 text-sm leading-6 text-[#6d6258]">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contacto" className="bg-[#1a1612] text-[#fffaf4]">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2">
            <div>
              <p className="section-kicker text-[#d7bc97]">Contacto</p>
              <h2 className="mt-3 font-display text-4xl">Hablemos de tu próximo detalle</h2>
              <p className="mt-4 max-w-lg leading-7 text-[#d8cfc6]">{setting(settings, 'hours')}</p>
            </div>
            <div className="space-y-3 text-sm leading-7 text-[#d8cfc6]">
              <p>
                <strong className="text-white">Teléfono / WhatsApp:</strong> {phoneDisplay}
              </p>
              {setting(settings, 'email') ? (
                <p>
                  <strong className="text-white">Correo:</strong> {setting(settings, 'email')}
                </p>
              ) : null}
              {setting(settings, 'city') ? (
                <p>
                  <strong className="text-white">Ciudad:</strong> {setting(settings, 'city')}
                </p>
              ) : null}
              {setting(settings, 'address') ? (
                <p>
                  <strong className="text-white">Dirección:</strong> {setting(settings, 'address')}
                </p>
              ) : null}
              {setting(settings, 'instagram') ? (
                <p>
                  <strong className="text-white">Instagram:</strong> {setting(settings, 'instagram')}
                </p>
              ) : null}
              {setting(settings, 'facebook') ? (
                <p>
                  <strong className="text-white">Facebook:</strong> {setting(settings, 'facebook')}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter brandName={brandName} phoneDisplay={phoneDisplay} />

      <a href={wa} target="_blank" rel="noopener noreferrer" className="whatsapp-float">
        WhatsApp
      </a>
    </div>
  );
}
