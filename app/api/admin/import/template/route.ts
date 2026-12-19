import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth-guard';
import { buildCatalogTemplateBuffer } from '@/lib/catalog-excel';

export async function GET() {
  try {
    await requirePermission('catalogo:import');
    const buffer = await buildCatalogTemplateBuffer();
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="plantilla-catalogo-aroma-moments.xlsx"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo generar la plantilla';
    const status = message === 'No autorizado' || message === 'Permiso denegado' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
