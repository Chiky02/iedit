import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth-guard';
import { saveMediaFile } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const user = await requirePermission('media:upload');
    const form = await req.formData();
    const files = form.getAll('file').concat(form.getAll('files')).filter((item): item is File => item instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: 'Archivo requerido' }, { status: 400 });
    }

    const uploaded = [];
    for (const file of files) {
      uploaded.push(await saveMediaFile(file, user.id));
    }

    return NextResponse.json({ files: uploaded, url: uploaded[0]?.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo subir la imagen';
    const status = message === 'No autorizado' || message === 'Permiso denegado' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
