import { prisma } from '../lib/prisma';
import bcryptjs from 'bcryptjs';
import { DEFAULT_SETTINGS } from '../lib/settings';

const permissions = [
  { slug: 'catalogo:create', descripcion: 'Crear productos del catálogo' },
  { slug: 'catalogo:read', descripcion: 'Ver catálogo administrativo' },
  { slug: 'catalogo:update', descripcion: 'Editar productos del catálogo' },
  { slug: 'catalogo:delete', descripcion: 'Eliminar productos del catálogo' },
  { slug: 'catalogo:import', descripcion: 'Importar productos e imágenes de forma masiva' },
  { slug: 'contenido:read', descripcion: 'Ver textos de la landing' },
  { slug: 'contenido:update', descripcion: 'Editar textos de la landing' },
  { slug: 'contacto:update', descripcion: 'Editar WhatsApp y datos de contacto' },
  { slug: 'media:upload', descripcion: 'Subir imágenes al almacenamiento' },
  { slug: 'usuarios:create', descripcion: 'Crear usuarios' },
  { slug: 'usuarios:read', descripcion: 'Ver usuarios' },
  { slug: 'usuarios:update', descripcion: 'Editar usuarios' },
  { slug: 'usuarios:delete', descripcion: 'Eliminar usuarios' },
  { slug: 'roles:create', descripcion: 'Crear roles' },
  { slug: 'roles:read', descripcion: 'Ver roles' },
  { slug: 'roles:update', descripcion: 'Editar roles' },
  { slug: 'roles:delete', descripcion: 'Eliminar roles' },
];

const categories = [
  {
    nombre: 'Recuerdos para eventos',
    slug: 'recuerdos-eventos',
    descripcion: 'Detalles personalizados para baby showers, bautizos y celebraciones.',
    sortOrder: 1,
  },
  {
    nombre: 'Velas decorativas',
    slug: 'velas-decorativas',
    descripcion: 'Piezas aromáticas y figuras para regalar o decorar.',
    sortOrder: 2,
  },
  {
    nombre: 'Temporada',
    slug: 'temporada',
    descripcion: 'Colecciones especiales para fechas como Navidad.',
    sortOrder: 3,
  },
];

async function upsertPermission(permission: { slug: string; descripcion: string }) {
  return prisma.permission.upsert({
    where: { slug: permission.slug },
    update: { descripcion: permission.descripcion },
    create: permission,
  });
}

async function assignPermission(roleId: string, permissionId: string) {
  return prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId, permissionId } },
    update: {},
    create: { roleId, permissionId },
  });
}

async function main() {
  console.log('Sembrando Aroma Moments...');

  await prisma.permission.deleteMany({
    where: {
      slug: {
        in: [
          'noticias:create',
          'noticias:read',
          'noticias:update',
          'noticias:delete',
          'sugerencias:read',
          'sugerencias:delete',
        ],
      },
    },
  });

  const createdPermissions = await Promise.all(permissions.map(upsertPermission));

  const adminRole = await prisma.role.upsert({
    where: { nombre: 'admin' },
    update: { descripcion: 'Administrador con todos los permisos' },
    create: { nombre: 'admin', descripcion: 'Administrador con todos los permisos' },
  });

  for (const permission of createdPermissions) {
    await assignPermission(adminRole.id, permission.id);
  }

  const editorRole = await prisma.role.upsert({
    where: { nombre: 'editor' },
    update: { descripcion: 'Edita catálogo, contenido, contacto e imágenes' },
    create: { nombre: 'editor', descripcion: 'Edita catálogo, contenido, contacto e imágenes' },
  });

  const editorSlugs = createdPermissions
    .filter((permission) =>
      [
        'catalogo:create',
        'catalogo:read',
        'catalogo:update',
        'catalogo:delete',
        'catalogo:import',
        'contenido:read',
        'contenido:update',
        'contacto:update',
        'media:upload',
      ].includes(permission.slug)
    )
    .map((permission) => permission.id);

  await prisma.rolePermission.deleteMany({
    where: { roleId: editorRole.id, permissionId: { notIn: editorSlugs } },
  });

  for (const permissionId of editorSlugs) {
    await assignPermission(editorRole.id, permissionId);
  }

  const catalogoRole = await prisma.role.upsert({
    where: { nombre: 'catalogo' },
    update: { descripcion: 'Gestiona productos e imágenes del catálogo' },
    create: { nombre: 'catalogo', descripcion: 'Gestiona productos e imágenes del catálogo' },
  });

  const catalogoSlugs = createdPermissions
    .filter((permission) => permission.slug.startsWith('catalogo:') || permission.slug === 'media:upload')
    .map((permission) => permission.id);

  await prisma.rolePermission.deleteMany({
    where: { roleId: catalogoRole.id, permissionId: { notIn: catalogoSlugs } },
  });

  for (const permissionId of catalogoSlugs) {
    await assignPermission(catalogoRole.id, permissionId);
  }

  const adminPassword = await bcryptjs.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@aromamoments.com' },
    update: { roleId: adminRole.id, isActive: true },
    create: {
      email: 'admin@aromamoments.com',
      password: adminPassword,
      nombre: 'Administrador',
      roleId: adminRole.id,
    },
  });

  const legacyAdmin = await prisma.user.findUnique({ where: { email: 'admin@colegio.com' } });
  if (legacyAdmin) {
    await prisma.user.update({
      where: { id: legacyAdmin.id },
      data: { roleId: adminRole.id, isActive: true },
    });
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  const recuerdos = await prisma.category.findUnique({ where: { slug: 'recuerdos-eventos' } });
  const decorativas = await prisma.category.findUnique({ where: { slug: 'velas-decorativas' } });
  const temporada = await prisma.category.findUnique({ where: { slug: 'temporada' } });

  const products = [
    {
      nombre: 'Recuerdo baby shower personalizado',
      slug: 'recuerdo-baby-shower-personalizado',
      descripcion:
        'Frasco de vidrio con tapa dorada, lazo y etiqueta personalizada. Ideal como detalle para baby shower, bautizo o revelación de género.',
      precioTexto: 'Cotizar por WhatsApp',
      aroma: 'A elección',
      ocasion: 'Baby shower',
      tamano: 'Recuerdo individual',
      material: 'Vidrio, cera aromática y etiqueta personalizada',
      imagenUrl: '/catalog/baby-shower-recuerdos.jpg',
      destacado: true,
      visible: true,
      sortOrder: 1,
      categoryId: recuerdos?.id,
      autorId: admin.id,
    },
    {
      nombre: 'Vela jirafa artesanal',
      slug: 'vela-jirafa-artesanal',
      descripcion:
        'Vela decorativa en forma de jirafa, suave y delicada. Un detalle tierno para baby shower, cuarto de bebé o mesa de regalos.',
      precioTexto: 'Cotizar por WhatsApp',
      aroma: 'Suave',
      ocasion: 'Baby shower',
      tamano: 'Figura decorativa',
      material: 'Cera moldeada a mano',
      imagenUrl: '/catalog/vela-jirafa.png',
      destacado: true,
      visible: true,
      sortOrder: 2,
      categoryId: decorativas?.id,
      autorId: admin.id,
    },
    {
      nombre: 'Vela Feliz Navidad',
      slug: 'vela-feliz-navidad',
      descripcion:
        'Frasco con tapa de corcho, base aromática y estrellas de cera en tonos navideños. Perfecta para regalos de temporada y anchetas.',
      precioTexto: 'Cotizar por WhatsApp',
      aroma: 'Navideño',
      ocasion: 'Navidad',
      tamano: 'Frasco mediano',
      material: 'Vidrio, corcho y cera aromática',
      imagenUrl: '/catalog/vela-navidad.jpg',
      destacado: true,
      visible: true,
      sortOrder: 3,
      categoryId: temporada?.id,
      autorId: admin.id,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }

  console.log('Seed listo');
  console.log('Admin: admin@aromamoments.com / admin123');
}

main()
  .catch((error) => {
    console.error('Seed falló:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
