import { prisma } from '@/lib/prisma';

export type SettingsMap = Record<string, string>;

export const DEFAULT_SETTINGS: SettingsMap = {
  brandName: 'Aroma Moments',
  tagline: 'Velas aromáticas y recuerdos que se quedan en la memoria',
  heroTitle: 'Momentos que se encienden con aroma',
  heroText:
    'Diseñamos velas aromáticas, recuerdos personalizados y detalles para baby showers, celebraciones y fechas especiales. Cada pieza se prepara con cuidado para acompañar un momento único.',
  aboutTitle: 'Una marca pensada para regalar emoción',
  aboutText:
    'Aroma Moments crea velas y recuerdos artesanales para quienes quieren un detalle elegante, personalizado y listo para sorprender. Trabajamos pedidos por unidad, eventos y temporadas.',
  phone: '573002834099',
  phoneDisplay: '300 2834099',
  whatsappMessage: 'Hola, quiero información sobre las velas y recuerdos de Aroma Moments.',
  email: '',
  instagram: '',
  facebook: '',
  city: 'Colombia',
  address: '',
  hours: 'Atención por WhatsApp. Escríbenos y te confirmamos disponibilidad.',
  shippingInfo: 'Coordinamos entrega o envío según tu ciudad. Confirma cobertura y tiempos por WhatsApp.',
  paymentMethods: 'Acordamos el medio de pago al confirmar tu pedido por WhatsApp.',
  customOrdersText:
    'Personalizamos colores, aromas, etiquetas y empaque para baby showers, bautizos, matrimonios, grados y detalles corporativos.',
  minOrderEvents: 'Los pedidos para eventos se cotizan según cantidad, diseño y fecha de entrega.',
  leadTime: 'El tiempo de elaboración depende del diseño y la cantidad. Te lo confirmamos al cotizar.',
  materials: 'Velas aromáticas y piezas decorativas elaboradas a mano, con presentación lista para regalo.',
  careInstructions:
    'Enciende la vela sobre una superficie estable, recorta la mecha antes de cada uso y nunca la dejes sin supervisión.',
  seoDescription:
    'Aroma Moments: velas aromáticas, recuerdos personalizados y detalles para eventos. Pedidos por WhatsApp al 300 2834099.',
};

export async function getSettingsMap(): Promise<SettingsMap> {
  try {
    const rows = await prisma.setting.findMany();
    return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((row) => [row.key, row.value])) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function whatsappUrl(phone?: string, message?: string) {
  const digits = (phone ?? DEFAULT_SETTINGS.phone).replace(/\D/g, '');
  const text = message ?? DEFAULT_SETTINGS.whatsappMessage;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function setting(map: SettingsMap, key: keyof typeof DEFAULT_SETTINGS | string) {
  return map[key] || DEFAULT_SETTINGS[key] || '';
}
