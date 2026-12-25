import { NextResponse } from 'next/server';
import { buildCatalogPdfBuffer } from '@/lib/catalog-pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const buffer = await buildCatalogPdfBuffer();
    const inline = new URL(request.url).searchParams.get('inline') === '1';
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="catalogo-aroma-moments.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo generar el catálogo';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
