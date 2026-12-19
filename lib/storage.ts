import { prisma } from '@/lib/prisma';

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_SIZE = 8 * 1024 * 1024;

export function mediaUrl(id: string) {
  return `/api/media/${id}`;
}

export async function saveMediaFile(file: File, uploadedById?: string) {
  if (!ALLOWED.has(file.type)) {
    throw new Error('Formato no permitido. Usa JPG, PNG, WEBP o GIF.');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('La imagen no puede superar 8MB.');
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const asset = await prisma.mediaAsset.create({
    data: {
      filename: file.name || 'imagen',
      mimeType: file.type,
      size: file.size,
      data: bytes,
      uploadedById,
    },
  });

  return {
    id: asset.id,
    url: mediaUrl(asset.id),
    filename: asset.filename,
  };
}

export async function saveMediaBuffer(params: {
  filename: string;
  mimeType: string;
  data: Buffer;
  uploadedById?: string;
}) {
  if (!ALLOWED.has(params.mimeType)) {
    throw new Error('Formato no permitido. Usa JPG, PNG, WEBP o GIF.');
  }
  if (params.data.length > MAX_SIZE) {
    throw new Error('La imagen no puede superar 8MB.');
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: params.filename,
      mimeType: params.mimeType,
      size: params.data.length,
      data: params.data,
      uploadedById: params.uploadedById,
    },
  });

  return {
    id: asset.id,
    url: mediaUrl(asset.id),
    filename: asset.filename,
  };
}
