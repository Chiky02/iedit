import ExcelJS from 'exceljs';

export const CATALOG_EXCEL_COLUMNS = [
  'nombre',
  'descripcion',
  'categoria',
  'precio',
  'precioTexto',
  'aroma',
  'ocasion',
  'tamano',
  'material',
  'imagen',
  'destacado',
  'visible',
  'orden',
  'slug',
] as const;

export type CatalogExcelRow = Record<(typeof CATALOG_EXCEL_COLUMNS)[number], string>;

const EXAMPLE_ROW: CatalogExcelRow = {
  nombre: 'Vela lavanda personalizada',
  descripcion: 'Vela aromática en frasco de vidrio con etiqueta y lazo. Ideal para recuerdos de eventos.',
  categoria: 'Recuerdos para eventos',
  precio: '28000',
  precioTexto: 'Cotizar por WhatsApp',
  aroma: 'Lavanda',
  ocasion: 'Baby shower',
  tamano: 'Frasco mediano',
  material: 'Vidrio, cera aromática y etiqueta',
  imagen: '/catalog/baby-shower-recuerdos.jpg',
  destacado: 'si',
  visible: 'si',
  orden: '1',
  slug: 'vela-lavanda-personalizada',
};

function normalizeHeader(value: unknown) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
}

function cellText(value: ExcelJS.CellValue) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value).trim();
  }
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object' && 'text' in value && typeof value.text === 'string') {
    return value.text.trim();
  }
  if (typeof value === 'object' && 'result' in value) {
    return cellText(value.result as ExcelJS.CellValue);
  }
  return String(value).trim();
}

export async function buildCatalogTemplateBuffer() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Aroma Moments';
  const sheet = workbook.addWorksheet('Productos');

  sheet.columns = CATALOG_EXCEL_COLUMNS.map((header) => ({
    header,
    key: header,
    width: header === 'descripcion' ? 48 : header === 'nombre' || header === 'imagen' ? 32 : 18,
  }));

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FF1A1612' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD7BC97' },
  };

  sheet.addRow(EXAMPLE_ROW);
  sheet.getRow(2).alignment = { wrapText: true, vertical: 'top' };

  const notes = workbook.addWorksheet('Instrucciones');
  notes.columns = [{ header: 'Campo', key: 'campo', width: 18 }, { header: 'Uso', key: 'uso', width: 70 }];
  notes.addRows([
    { campo: 'nombre', uso: 'Obligatorio. Nombre visible del producto.' },
    { campo: 'descripcion', uso: 'Obligatorio. Texto de la ficha.' },
    { campo: 'categoria', uso: 'Nombre de la categoría. Si no existe, se crea.' },
    { campo: 'precio', uso: 'Valor numérico opcional, por ejemplo 28000.' },
    { campo: 'precioTexto', uso: 'Texto visible del precio, por ejemplo Cotizar por WhatsApp.' },
    { campo: 'imagen', uso: 'Obligatorio. Ruta pública o URL de la imagen.' },
    { campo: 'destacado', uso: 'si / no. Los destacados aparecen en la landing.' },
    { campo: 'visible', uso: 'si / no. Si es no, el producto queda desactivado en el catálogo público.' },
    { campo: 'orden', uso: 'Número para ordenar la lista.' },
    { campo: 'slug', uso: 'Opcional. Si se deja vacío se genera a partir del nombre.' },
  ]);
  notes.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function parseCatalogExcel(buffer: ArrayBuffer | Buffer) {
  const workbook = new ExcelJS.Workbook();
  const data = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  await workbook.xlsx.load(data as unknown as ExcelJS.Buffer);
  const sheet = workbook.getWorksheet('Productos') || workbook.worksheets[0];
  if (!sheet) return [];

  const headerRow = sheet.getRow(1);
  const headers: string[] = [];
  headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    headers[colNumber] = normalizeHeader(cellText(cell.value));
  });

  const rows: Record<string, string>[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const record: Record<string, string> = {};
    let hasValue = false;
    headers.forEach((header, colNumber) => {
      if (!header) return;
      const value = cellText(row.getCell(colNumber).value);
      record[header] = value;
      if (value) hasValue = true;
    });
    if (hasValue) rows.push(record);
  });

  return rows;
}
