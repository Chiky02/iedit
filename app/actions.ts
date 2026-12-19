'use server';

import { prisma } from '@/lib/prisma';
import { createToken, setAuthCookie, verifyAuth, clearAuthCookie } from '@/lib/auth';
import { getSessionUser, hasPermission, permissionSlugs, requirePermission } from '@/lib/auth-guard';
import { DEFAULT_SETTINGS } from '@/lib/settings';
import { slugify, uniqueSlug } from '@/lib/slug';
import bcryptjs from 'bcryptjs';

function normalizeString(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export async function loginAction(email: string, password: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });

    if (!user || !user.isActive) {
      return { error: 'Usuario o contraseña inválidos' };
    }

    const passwordMatch = await bcryptjs.compare(password, user.password);
    if (!passwordMatch) {
      return { error: 'Usuario o contraseña inválidos' };
    }

    const token = await createToken({
      userId: user.id,
      email: user.email,
    });

    await setAuthCookie(token);
    return { success: true };
  } catch (error) {
    console.error('Error en login:', error);
    return { error: 'Error al iniciar sesión' };
  }
}

export async function logoutAction() {
  await clearAuthCookie();
  return { success: true };
}

export async function getAdminData() {
  const user = await getSessionUser();
  if (!user || !user.isActive) {
    throw new Error('No autorizado');
  }

  const slugs = permissionSlugs(user);
  const canUsers = slugs.some((slug) => slug.startsWith('usuarios:'));
  const canRoles = slugs.some((slug) => slug.startsWith('roles:'));
  const canCatalog = slugs.some((slug) => slug.startsWith('catalogo:'));
  const canContent = slugs.some((slug) => slug.startsWith('contenido:') || slug === 'contacto:update');

  const [users, roles, permissions, products, categories, settings, media] = await Promise.all([
    canUsers
      ? prisma.user.findMany({
          include: { role: true },
          orderBy: { createdAt: 'desc' },
        })
      : Promise.resolve([]),
    canRoles || canUsers
      ? prisma.role.findMany({
          include: {
            permissions: { include: { permission: true } },
            users: { select: { id: true } },
          },
          orderBy: { nombre: 'asc' },
        })
      : Promise.resolve([]),
    canRoles ? prisma.permission.findMany({ orderBy: { slug: 'asc' } }) : Promise.resolve([]),
    canCatalog
      ? prisma.product.findMany({
          include: { category: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        })
      : Promise.resolve([]),
    canCatalog ? prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }) : Promise.resolve([]),
    canContent ? prisma.setting.findMany() : Promise.resolve([]),
    slugs.includes('media:upload') || canCatalog
      ? prisma.mediaAsset.findMany({
          select: { id: true, filename: true, mimeType: true, size: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 60,
        })
      : Promise.resolve([]),
  ]);

  const settingsMap = {
    ...DEFAULT_SETTINGS,
    ...Object.fromEntries(settings.map((row) => [row.key, row.value])),
  };

  return {
    users: users.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      email: item.email,
      isActive: item.isActive,
      role: { id: item.role.id, nombre: item.role.nombre },
    })),
    roles: roles.map((role) => ({
      id: role.id,
      nombre: role.nombre,
      descripcion: role.descripcion,
      permissions: role.permissions.map((item) => ({
        permission: { slug: item.permission.slug, descripcion: item.permission.descripcion },
      })),
      users: role.users,
    })),
    permissions: permissions.map((item) => ({ slug: item.slug, descripcion: item.descripcion })),
    products: products.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      slug: item.slug,
      descripcion: item.descripcion,
      precio: item.precio ? Number(item.precio) : null,
      precioTexto: item.precioTexto,
      aroma: item.aroma,
      ocasion: item.ocasion,
      tamano: item.tamano,
      material: item.material,
      imagenUrl: item.imagenUrl,
      destacado: item.destacado,
      visible: item.visible,
      sortOrder: item.sortOrder,
      categoryId: item.categoryId,
      categoryName: item.category?.nombre ?? null,
    })),
    categories: categories.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      slug: item.slug,
    })),
    settings: settingsMap,
    media: media.map((item) => ({
      id: item.id,
      filename: item.filename,
      mimeType: item.mimeType,
      size: item.size,
      url: `/api/media/${item.id}`,
      createdAt: item.createdAt.toISOString(),
    })),
    currentUserPermissionSlugs: slugs,
    currentUserName: user.nombre,
  };
}

export async function saveProductAction(form: {
  id?: string;
  nombre: string;
  descripcion: string;
  precio?: string;
  precioTexto?: string;
  aroma?: string;
  ocasion?: string;
  tamano?: string;
  material?: string;
  imagenUrl: string;
  destacado: boolean;
  visible: boolean;
  sortOrder: number;
  categoryId?: string;
}) {
  try {
    const isEdit = Boolean(form.id);
    const user = await requirePermission(isEdit ? 'catalogo:update' : 'catalogo:create');
    const nombre = normalizeString(form.nombre);
    const descripcion = normalizeString(form.descripcion);
    const imagenUrl = normalizeString(form.imagenUrl);

    if (!nombre || !descripcion || !imagenUrl) {
      return { error: 'Nombre, descripción e imagen son obligatorios' };
    }

    const precioNumber = normalizeString(form.precio);
    const data = {
      nombre,
      descripcion,
      precio: precioNumber ? Number(precioNumber) : null,
      precioTexto: normalizeString(form.precioTexto) || null,
      aroma: normalizeString(form.aroma) || null,
      ocasion: normalizeString(form.ocasion) || null,
      tamano: normalizeString(form.tamano) || null,
      material: normalizeString(form.material) || null,
      imagenUrl,
      destacado: Boolean(form.destacado),
      visible: Boolean(form.visible),
      sortOrder: Number(form.sortOrder) || 0,
      categoryId: normalizeString(form.categoryId) || null,
    };

    if (isEdit && form.id) {
      await prisma.product.update({ where: { id: form.id }, data });
      return { success: true };
    }

    let slug = slugify(nombre) || uniqueSlug(nombre);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) slug = uniqueSlug(nombre);

    await prisma.product.create({
      data: {
        ...data,
        slug,
        autorId: user.id,
      },
    });

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo guardar el producto' };
  }
}

export async function deleteProductAction(id: string) {
  try {
    await requirePermission('catalogo:delete');
    await prisma.product.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo eliminar el producto' };
  }
}

export async function toggleProductVisibilityAction(id: string) {
  try {
    await requirePermission('catalogo:update');
    const product = await prisma.product.findUnique({ where: { id }, select: { visible: true } });
    if (!product) return { error: 'Producto no encontrado' };
    await prisma.product.update({
      where: { id },
      data: { visible: !product.visible },
    });
    return { success: true, visible: !product.visible };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo cambiar la visibilidad' };
  }
}

export async function saveCategoryAction(nombre: string) {
  try {
    await requirePermission('catalogo:create');
    const name = normalizeString(nombre);
    if (!name) return { error: 'El nombre de la categoría es obligatorio' };

    const slug = slugify(name);
    await prisma.category.upsert({
      where: { slug },
      update: { nombre: name },
      create: { nombre: name, slug, sortOrder: 99 },
    });
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo guardar la categoría' };
  }
}

const CONTACT_KEYS = new Set([
  'phone',
  'phoneDisplay',
  'whatsappMessage',
  'email',
  'instagram',
  'facebook',
  'city',
  'address',
  'hours',
]);

export async function saveSettingsAction(values: Record<string, string>) {
  try {
    const user = await getSessionUser();
    if (!user || !user.isActive) return { error: 'No autorizado' };

    const canContent = hasPermission(user, 'contenido:update');
    const canContact = hasPermission(user, 'contacto:update');
    if (!canContent && !canContact) return { error: 'Permiso denegado' };

    for (const [key, raw] of Object.entries(values)) {
      if (!(key in DEFAULT_SETTINGS)) continue;
      const isContact = CONTACT_KEYS.has(key);
      if (isContact && !canContact && !canContent) continue;
      if (isContact && !canContact) continue;
      if (!isContact && !canContent) continue;

      const value = typeof raw === 'string' ? raw.trim() : '';
      await prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudieron guardar los datos' };
  }
}

export async function createUserAction(nombre: string, email: string, password: string, roleId: string) {
  try {
    await requirePermission('usuarios:create');
    const name = normalizeString(nombre);
    const emailValue = normalizeString(email).toLowerCase();
    const passwordValue = normalizeString(password);

    if (!name || !emailValue || !passwordValue || !roleId) {
      return { error: 'Todos los campos obligatorios deben completarse' };
    }

    const hashedPassword = await bcryptjs.hash(passwordValue, 10);
    await prisma.user.create({
      data: { nombre: name, email: emailValue, password: hashedPassword, roleId },
    });

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Error al guardar el usuario' };
  }
}

export async function updateUserAction(
  id: string,
  nombre: string,
  email: string,
  roleId: string,
  isActive: boolean,
  password?: string
) {
  try {
    await requirePermission('usuarios:update');
    const name = normalizeString(nombre);
    const emailValue = normalizeString(email).toLowerCase();

    if (!id || !name || !emailValue || !roleId) {
      return { error: 'Todos los campos obligatorios deben completarse' };
    }

    const data: {
      nombre: string;
      email: string;
      roleId: string;
      isActive: boolean;
      password?: string;
    } = { nombre: name, email: emailValue, roleId, isActive };

    if (password && normalizeString(password).length > 0) {
      data.password = await bcryptjs.hash(normalizeString(password), 10);
    }

    await prisma.user.update({ where: { id }, data });
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Error al actualizar el usuario' };
  }
}

export async function deleteUserAction(id: string) {
  try {
    await requirePermission('usuarios:delete');
    const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!user) return { error: 'Usuario no encontrado' };
    if (user.email === 'admin@aromamoments.com' || user.role.nombre === 'admin') {
      return { error: 'No se puede eliminar el usuario administrador del sistema' };
    }
    await prisma.user.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Error al eliminar el usuario' };
  }
}

export async function createRoleAction(nombre: string, descripcion: string, permissionSlugList: string[]) {
  try {
    await requirePermission('roles:create');
    const roleName = normalizeString(nombre);
    if (!roleName) return { error: 'El nombre del rol es obligatorio' };

    const permissions = await prisma.permission.findMany({
      where: { slug: { in: permissionSlugList } },
    });

    const role = await prisma.role.create({
      data: { nombre: roleName, descripcion: normalizeString(descripcion) || null },
    });

    await Promise.all(
      permissions.map((permission) =>
        prisma.rolePermission.create({
          data: { roleId: role.id, permissionId: permission.id },
        })
      )
    );

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Error al guardar el rol' };
  }
}

export async function updateRoleAction(
  id: string,
  nombre: string,
  descripcion: string,
  permissionSlugList: string[]
) {
  try {
    await requirePermission('roles:update');
    const roleName = normalizeString(nombre);
    if (!roleName) return { error: 'El nombre del rol es obligatorio' };

    const existingRole = await prisma.role.findUnique({ where: { id } });
    if (!existingRole) return { error: 'Rol no encontrado' };
    if (existingRole.nombre === 'admin') return { error: 'No se puede editar el rol administrador del sistema' };

    const duplicateRole = await prisma.role.findFirst({
      where: { nombre: roleName, id: { not: id } },
    });
    if (duplicateRole) return { error: 'Ya existe un rol con ese nombre' };

    const permissions = await prisma.permission.findMany({
      where: { slug: { in: permissionSlugList } },
    });

    await prisma.role.update({
      where: { id },
      data: { nombre: roleName, descripcion: normalizeString(descripcion) || null },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: id } });
    await Promise.all(
      permissions.map((permission) =>
        prisma.rolePermission.create({
          data: { roleId: id, permissionId: permission.id },
        })
      )
    );

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Error al actualizar el rol' };
  }
}

export async function deleteRoleAction(id: string) {
  try {
    await requirePermission('roles:delete');
    const role = await prisma.role.findUnique({ where: { id }, include: { users: true } });
    if (!role) return { error: 'Rol no encontrado' };
    if (role.nombre === 'admin') return { error: 'No se puede eliminar el rol de administrador del sistema' };
    if (role.users.length > 0) {
      return { error: 'No se puede eliminar un rol asignado a usuarios. Primero reasigna los usuarios a otro rol.' };
    }
    await prisma.role.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Error al eliminar el rol' };
  }
}

export async function getSessionSummary() {
  const auth = await verifyAuth();
  if (!auth) return null;
  const user = await getSessionUser();
  if (!user) return null;
  return { nombre: user.nombre, permissions: permissionSlugs(user) };
}
