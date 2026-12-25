import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { mapCatalogProduct, priceLabel, type CatalogProduct } from '@/lib/catalog';
import { prisma } from '@/lib/prisma';
import { getSettingsMap, setting } from '@/lib/settings';

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 42;
const CREAM = '#F4EEE6';
const INK = '#1A1612';
const MUTED = '#6D6258';
const GOLD = '#B8956A';
const GOLD_DEEP = '#8C6D45';
const LINE = '#E4D5C4';
const CARD = '#FFFDF9';

type PdfDoc = InstanceType<typeof PDFDocument>;

function assetPath(...parts: string[]) {
  return path.join(process.cwd(), ...parts);
}

function paintPage(doc: PdfDoc) {
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(CREAM);
}

function drawGoldLine(doc: PdfDoc, x: number, y: number, width = 72) {
  doc.save();
  doc.strokeColor(GOLD).lineWidth(1).moveTo(x, y).lineTo(x + width, y).stroke();
  doc.restore();
}

async function loadImageBuffer(imagenUrl: string): Promise<Buffer | null> {
  try {
    let raw: Buffer | null = null;

    if (imagenUrl.startsWith('/api/media/')) {
      const id = imagenUrl.split('/').filter(Boolean).pop();
      if (!id) return null;
      const asset = await prisma.mediaAsset.findUnique({ where: { id } });
      if (asset) raw = Buffer.from(asset.data);
    } else if (imagenUrl.startsWith('/')) {
      raw = await fs.promises.readFile(assetPath('public', imagenUrl.replace(/^\//, '')));
    } else if (/^https?:\/\//i.test(imagenUrl)) {
      const response = await fetch(imagenUrl);
      if (response.ok) raw = Buffer.from(await response.arrayBuffer());
    }

    if (!raw) return null;

    return await sharp(raw)
      .rotate()
      .resize(720, 900, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}

function registerFonts(doc: PdfDoc) {
  const fonts = {
    display: assetPath('assets/fonts/CormorantGaramond-Regular.ttf'),
    displayBold: assetPath('assets/fonts/CormorantGaramond-SemiBold.ttf'),
    sans: assetPath('assets/fonts/Outfit-Regular.ttf'),
    sansMedium: assetPath('assets/fonts/Outfit-Medium.ttf'),
  };

  if (fs.existsSync(fonts.display)) doc.registerFont('Display', fonts.display);
  if (fs.existsSync(fonts.displayBold)) doc.registerFont('DisplayBold', fonts.displayBold);
  if (fs.existsSync(fonts.sans)) doc.registerFont('Sans', fonts.sans);
  if (fs.existsSync(fonts.sansMedium)) doc.registerFont('SansMedium', fonts.sansMedium);

  return {
    display: fs.existsSync(fonts.display) ? 'Display' : 'Times-Roman',
    displayBold: fs.existsSync(fonts.displayBold) ? 'DisplayBold' : 'Times-Bold',
    sans: fs.existsSync(fonts.sans) ? 'Sans' : 'Helvetica',
    sansMedium: fs.existsSync(fonts.sansMedium) ? 'SansMedium' : 'Helvetica-Bold',
  };
}

function drawCover(
  doc: PdfDoc,
  fonts: ReturnType<typeof registerFonts>,
  brandName: string,
  tagline: string,
  phoneDisplay: string
) {
  paintPage(doc);

  const logoPath = assetPath('public/brand/logo.jpg');
  if (fs.existsSync(logoPath)) {
    const logoSize = 248;
    doc.image(logoPath, (PAGE_W - logoSize) / 2, 118, { width: logoSize, height: logoSize });
  }

  doc
    .fillColor(GOLD_DEEP)
    .font(fonts.sansMedium)
    .fontSize(10)
    .text('CATÁLOGO', MARGIN, 400, { width: PAGE_W - MARGIN * 2, align: 'center', characterSpacing: 3.4 });

  doc
    .fillColor(INK)
    .font(fonts.display)
    .fontSize(34)
    .text(brandName, MARGIN, 422, { width: PAGE_W - MARGIN * 2, align: 'center' });

  drawGoldLine(doc, (PAGE_W - 72) / 2, 470);

  doc
    .fillColor(MUTED)
    .font(fonts.sans)
    .fontSize(11)
    .text(tagline, 90, 490, { width: PAGE_W - 180, align: 'center', lineGap: 3 });

  doc
    .fillColor(INK)
    .font(fonts.sans)
    .fontSize(10)
    .text(`Pedidos por WhatsApp  ·  ${phoneDisplay}`, MARGIN, 740, {
      width: PAGE_W - MARGIN * 2,
      align: 'center',
    });
}

function drawInnerHeader(doc: PdfDoc, fonts: ReturnType<typeof registerFonts>, brandName: string) {
  const logoPath = assetPath('public/brand/logo.jpg');
  if (fs.existsSync(logoPath)) {
    doc.save();
    doc.circle(MARGIN + 16, 36, 16).clip();
    doc.image(logoPath, MARGIN, 20, { width: 32, height: 32 });
    doc.restore();
  }

  doc
    .fillColor(INK)
    .font(fonts.display)
    .fontSize(14)
    .text(brandName, MARGIN + 42, 24, { characterSpacing: 1.1 });

  doc
    .fillColor(GOLD_DEEP)
    .font(fonts.sans)
    .fontSize(8)
    .text('CATÁLOGO', MARGIN + 42, 40, { characterSpacing: 1.8 });

  doc
    .strokeColor(LINE)
    .lineWidth(1)
    .moveTo(MARGIN, 64)
    .lineTo(PAGE_W - MARGIN, 64)
    .stroke();
}

function drawFooter(doc: PdfDoc, fonts: ReturnType<typeof registerFonts>, brandName: string, phoneDisplay: string, page: number) {
  doc
    .strokeColor(LINE)
    .lineWidth(1)
    .moveTo(MARGIN, PAGE_H - 40)
    .lineTo(PAGE_W - MARGIN, PAGE_H - 40)
    .stroke();

  doc
    .fillColor(MUTED)
    .font(fonts.sans)
    .fontSize(8)
    .text(`${brandName}  ·  Velas aromáticas y recuerdos  ·  ${phoneDisplay}`, MARGIN, PAGE_H - 30, {
      width: PAGE_W - MARGIN * 2 - 40,
    });

  doc.fillColor(GOLD_DEEP).font(fonts.sans).fontSize(8).text(String(page), PAGE_W - MARGIN - 24, PAGE_H - 30, {
    width: 24,
    align: 'right',
  });
}

function productDetails(product: CatalogProduct) {
  return [
    product.aroma ? `Aroma: ${product.aroma}` : null,
    product.ocasion ? `Ocasión: ${product.ocasion}` : null,
    product.tamano ? `Tamaño: ${product.tamano}` : null,
    product.material ? `Material: ${product.material}` : null,
  ].filter(Boolean) as string[];
}

function drawProduct(
  doc: PdfDoc,
  fonts: ReturnType<typeof registerFonts>,
  product: CatalogProduct,
  image: Buffer | null,
  top: number
) {
  const cardX = MARGIN;
  const cardW = PAGE_W - MARGIN * 2;
  const cardH = 318;
  const imageW = 168;
  const imageH = 210;

  doc.roundedRect(cardX, top, cardW, cardH, 18).fill(CARD);
  doc.roundedRect(cardX, top, cardW, cardH, 18).strokeColor(LINE).lineWidth(1).stroke();

  const imageX = cardX + 18;
  const imageY = top + 18;
  doc.save();
  doc.roundedRect(imageX, imageY, imageW, imageH, 14).clip();
  if (image) {
    doc.image(image, imageX, imageY, { width: imageW, height: imageH });
  } else {
    doc.rect(imageX, imageY, imageW, imageH).fill('#EFE6DB');
  }
  doc.restore();

  const textX = imageX + imageW + 18;
  const textW = cardX + cardW - 18 - textX;
  let y = top + 22;

  if (product.ocasion && product.ocasion !== product.categoryName) {
    doc
      .fillColor(GOLD_DEEP)
      .font(fonts.sansMedium)
      .fontSize(8)
      .text(product.ocasion.toUpperCase(), textX, y, {
        width: textW,
        characterSpacing: 1.4,
      });
    y += 18;
  }

  doc.fillColor(INK).font(fonts.display).fontSize(22).text(product.nombre, textX, y, { width: textW, lineGap: 1 });
  y = doc.y + 8;

  doc.fillColor(MUTED).font(fonts.sans).fontSize(9).text(product.descripcion, textX, y, {
    width: textW,
    height: 78,
    lineGap: 2,
    ellipsis: true,
  });
  y = Math.min(doc.y + 10, top + 196);

  const details = productDetails(product);
  if (details.length > 0) {
    doc.fillColor(MUTED).font(fonts.sans).fontSize(8.5).text(details.join('   ·   '), textX, y, {
      width: textW,
      height: 36,
      lineGap: 2,
    });
  }

  doc
    .fillColor(INK)
    .font(fonts.sansMedium)
    .fontSize(11)
    .text(priceLabel(product), textX, top + cardH - 40, { width: textW });
}

export async function buildCatalogPdfBuffer() {
  const settings = await getSettingsMap();
  const products = (
    await prisma.product.findMany({
      where: { visible: true },
      include: { category: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })
  ).map(mapCatalogProduct);

  const categoryOrder = new Map(
    (
      await prisma.category.findMany({
        orderBy: { sortOrder: 'asc' },
        select: { nombre: true },
      })
    ).map((category, index) => [category.nombre, index])
  );
  const grouped = [...products].sort((a, b) => {
    const orderA = categoryOrder.get(a.categoryName || '') ?? 999;
    const orderB = categoryOrder.get(b.categoryName || '') ?? 999;
    return orderA - orderB;
  });
  const images = await Promise.all(grouped.map((product) => loadImageBuffer(product.imagenUrl)));
  const brandName = setting(settings, 'brandName');
  const tagline = setting(settings, 'tagline');
  const phoneDisplay = setting(settings, 'phoneDisplay');

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    info: {
      Title: `Catálogo ${brandName}`,
      Author: brandName,
      Subject: 'Catálogo de velas aromáticas y recuerdos',
    },
  });

  const chunks: Buffer[] = [];
  doc.on('data', (chunk) => chunks.push(chunk as Buffer));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const fonts = registerFonts(doc);
  drawCover(doc, fonts, brandName, tagline, phoneDisplay);

  if (grouped.length === 0) {
    doc.addPage();
    paintPage(doc);
    drawInnerHeader(doc, fonts, brandName);
    doc
      .fillColor(MUTED)
      .font(fonts.sans)
      .fontSize(12)
      .text('Pronto publicaremos nuevas piezas en el catálogo.', MARGIN, 120, {
        width: PAGE_W - MARGIN * 2,
      });
    drawFooter(doc, fonts, brandName, phoneDisplay, 2);
  } else {
    let page = 1;
    let y = 82;
    let lastCategory = '';

    const openContentPage = () => {
      doc.addPage();
      page += 1;
      y = 82;
      paintPage(doc);
      drawInnerHeader(doc, fonts, brandName);
      drawFooter(doc, fonts, brandName, phoneDisplay, page);
    };

    grouped.forEach((product, index) => {
      const category = product.categoryName || 'Colección';
      const needsCategory = category !== lastCategory;
      const needed = 318 + (needsCategory ? 28 : 0);

      if (page === 1 || y + needed > PAGE_H - 52) {
        openContentPage();
      }

      if (needsCategory) {
        doc
          .fillColor(GOLD_DEEP)
          .font(fonts.sansMedium)
          .fontSize(9)
          .text(category.toUpperCase(), MARGIN, y, { characterSpacing: 1.8 });
        drawGoldLine(doc, MARGIN, y + 16, 48);
        y += 28;
        lastCategory = category;
      }

      drawProduct(doc, fonts, product, images[index], y);
      y += 332;
    });
  }

  doc.end();
  return done;
}
