import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const display = localFont({
  src: [
    {
      path: './fonts/CormorantGaramond-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: './fonts/CormorantGaramond-SemiBold.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: './fonts/CormorantGaramond-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-display',
  display: 'swap',
});

const sans = localFont({
  src: [
    {
      path: './fonts/Outfit-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/Outfit-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: './fonts/Outfit-SemiBold.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: './fonts/Outfit-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aroma Moments | Velas aromáticas y recuerdos',
  description:
    'Velas aromáticas, recuerdos personalizados y detalles para eventos.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
