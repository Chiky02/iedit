'use client';

import { useState } from 'react';

const FIELDS: { key: string; label: string; group: 'contacto' | 'contenido'; multiline?: boolean }[] = [
  { key: 'phone', label: 'WhatsApp (dígitos con país)', group: 'contacto' },
  { key: 'phoneDisplay', label: 'Teléfono visible', group: 'contacto' },
  { key: 'whatsappMessage', label: 'Mensaje inicial de WhatsApp', group: 'contacto', multiline: true },
  { key: 'email', label: 'Correo', group: 'contacto' },
  { key: 'instagram', label: 'Instagram', group: 'contacto' },
  { key: 'facebook', label: 'Facebook', group: 'contacto' },
  { key: 'city', label: 'Ciudad', group: 'contacto' },
  { key: 'address', label: 'Dirección o punto de entrega', group: 'contacto' },
  { key: 'hours', label: 'Horario / atención', group: 'contacto', multiline: true },
  { key: 'brandName', label: 'Nombre de marca', group: 'contenido' },
  { key: 'tagline', label: 'Eslogan', group: 'contenido' },
  { key: 'heroTitle', label: 'Título principal', group: 'contenido' },
  { key: 'heroText', label: 'Texto principal', group: 'contenido', multiline: true },
  { key: 'aboutTitle', label: 'Título de la marca', group: 'contenido' },
  { key: 'aboutText', label: 'Texto de la marca', group: 'contenido', multiline: true },
  { key: 'customOrdersText', label: 'Pedidos personalizados', group: 'contenido', multiline: true },
  { key: 'minOrderEvents', label: 'Pedidos para eventos', group: 'contenido', multiline: true },
  { key: 'leadTime', label: 'Tiempos de elaboración', group: 'contenido', multiline: true },
  { key: 'shippingInfo', label: 'Envíos y entregas', group: 'contenido', multiline: true },
  { key: 'paymentMethods', label: 'Medios de pago', group: 'contenido', multiline: true },
  { key: 'materials', label: 'Materiales', group: 'contenido', multiline: true },
  { key: 'careInstructions', label: 'Cuidado de las velas', group: 'contenido', multiline: true },
  { key: 'seoDescription', label: 'Descripción SEO', group: 'contenido', multiline: true },
];

type Props = {
  settings: Record<string, string>;
  canContact: boolean;
  canContent: boolean;
  isPending: boolean;
  onSubmit: (values: Record<string, string>) => void;
};

export function SettingsSection({ settings, canContact, canContent, isPending, onSubmit }: Props) {
  const [values, setValues] = useState(settings);

  const visibleFields = FIELDS.filter((field) => (field.group === 'contacto' ? canContact || canContent : canContent));

  return (
    <section className="admin-card p-6">
      <h2 className="font-display text-3xl">Contenido y contacto</h2>
      <p className="mt-2 text-sm text-[#6d6258]">
        El número de WhatsApp, los textos de la landing y los datos comerciales se editan aquí según tus permisos.
      </p>
      <form
        className="mt-6 grid gap-4 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(values);
        }}
      >
        {visibleFields.map((field) => (
          <label key={field.key} className={`text-sm ${field.multiline ? 'md:col-span-2' : ''}`}>
            {field.label}
            {field.multiline ? (
              <textarea
                className="admin-input mt-2 min-h-24"
                value={values[field.key] ?? ''}
                onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
              />
            ) : (
              <input
                className="admin-input mt-2"
                value={values[field.key] ?? ''}
                onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
              />
            )}
          </label>
        ))}
        <div className="md:col-span-2">
          <button className="btn-primary" type="submit" disabled={isPending}>
            Guardar cambios
          </button>
        </div>
      </form>
    </section>
  );
}
