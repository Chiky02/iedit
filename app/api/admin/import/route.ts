import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/auth-guard';
import { parseCatalogExcel } from '@/lib/catalog-excel';
import { saveMediaFile } from '@/lib/storage';
import { slugify, uniqueSlug } from '@/lib/slug';

function parseCsv(text: string) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((header) =>
    header
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '')
  );
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() ?? '';
    });
    return row;
  });
}

function splitCsvLine(line: string) {
  const result: string[] = [];
  let current = '';
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function isExcelFile(file: File) {
  const name = file.name.toLowerCase();
  return (
    name.endsWith('.xlsx') ||
    name.endsWith('.xls') ||
    file.type.includes('spreadsheet') ||
    file.type.includes('excel')
  );
}

async function resolveCategoryId(value: string) {
  if (!value) return null;
  const slug = slugify(value);
  const existing = await prisma.category.findFirst({
    where: { OR: [{ slug }, { nombre: { equals: value, mode: 'insensitive' } }] },
  });
  if (existing) return existing.id;
  const created = await prisma.category.create({
    data: { nombre: value, slug: slug || uniqueSlug(value), sortOrder: 99 },
  });
  return created.id;
}

async function importRows(
  rows: Record<string, string>[],
  userId: string,
  errors: string[]
) {
  let created = 0;
  let updated = 0;

  for (const [index, row] of rows.entries()) {
    try {
      const nombre = row.nombre || row.name || row.titulo;
      const descripcion = row.descripcion || row.description || nombre;
      const imagenUrl = row.imagen || row.imagenurl || row.image || row.imagen_url;
      if (!nombre || !imagenUrl) {
        errors.push(`Fila ${index + 2}: nombre e imagen son obligatorios`);
        continue;
      }

      const slug = slugify(row.slug || nombre) || uniqueSlug(nombre);
      const categoryId = await resolveCategoryId(row.categoria || row.category || '');
      const payload = {
        nombre,
        descripcion,
        precio: row.precio ? Number(String(row.precio).replace(',', '.')) : null,
        precioTexto: row.preciotexto || row.precio_texto || null,
        aroma: row.aroma || null,
        ocasion: row.ocasion || null,
        tamano: row.tamano || row.tamaño || null,
        material: row.material || null,
        imagenUrl,
        destacado: ['1', 'true', 'si', 'sí', 'yes'].includes((row.destacado || '').toLowerCase()),
        visible: row.visible ? !['0', 'false', 'no'].includes(row.visible.toLowerCase()) : true,
        sortOrder: row.orden ? Number(row.orden) : index + 1,
        categoryId,
      };

      const existing = await prisma.product.findUnique({ where: { slug } });
      if (existing) {
        await prisma.product.update({ where: { slug }, data: payload });
        updated += 1;
      } else {
        await prisma.product.create({
          data: { ...payload, slug, autorId: userId },
        });
        created += 1;
      }
    } catch (error) {
      errors.push(`Fila ${index + 2}: ${error instanceof Error ? error.message : 'error'}`);
    }
  }

  return { created, updated };
}

export async function POST(req: NextRequest) {
  try {
    const user = await requirePermission('catalogo:import');
    const form = await req.formData();
    const catalogFile = (form.get('excel') || form.get('csv') || form.get('file')) as File | null;
    const imageFiles = form.getAll('images').filter((item): item is File => item instanceof File);
    const createFromImages = form.get('createFromImages') === 'true';

    let created = 0;
    let updated = 0;
    const errors: string[] = [];

    if (catalogFile instanceof File && catalogFile.size > 0) {
      const rows = isExcelFile(catalogFile)
        ? await parseCatalogExcel(await catalogFile.arrayBuffer())
        : parseCsv(await catalogFile.text());
      const result = await importRows(rows, user.id, errors);
      created += result.created;
      updated += result.updated;
    }

    if (imageFiles.length > 0) {
      await requirePermission('media:upload');
      for (const file of imageFiles) {
        try {
          const saved = await saveMediaFile(file, user.id);
          if (createFromImages) {
            const nombre = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
            await prisma.product.create({
              data: {
                nombre,
                slug: uniqueSlug(nombre),
                descripcion: `Producto importado desde ${file.name}. Completa aroma, ocasión y precio desde el catálogo.`,
                precioTexto: 'Cotizar por WhatsApp',
                imagenUrl: saved.url,
                destacado: false,
                visible: true,
                sortOrder: 50,
                autorId: user.id,
              },
            });
            created += 1;
          }
        } catch (error) {
          errors.push(`${file.name}: ${error instanceof Error ? error.message : 'error'}`);
        }
      }
    }

    return NextResponse.json({ created, updated, errors });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo importar';
    const status = message === 'No autorizado' || message === 'Permiso denegado' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
