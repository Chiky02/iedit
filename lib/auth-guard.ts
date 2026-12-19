import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function getSessionUser() {
  const auth = await verifyAuth();
  if (!auth) return null;

  return prisma.user.findUnique({
    where: { id: auth.userId },
    include: {
      role: {
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      },
    },
  });
}

export function hasPermission(
  user: Awaited<ReturnType<typeof getSessionUser>>,
  slug: string
) {
  if (!user || !user.role) return false;
  return user.role.permissions.some((rolePermission) => rolePermission.permission.slug === slug);
}

export async function requireAuth() {
  const user = await getSessionUser();
  if (!user || !user.isActive) {
    throw new Error('No autorizado');
  }
  return user;
}

export async function requirePermission(slug: string) {
  const user = await requireAuth();
  if (!hasPermission(user, slug)) {
    throw new Error('Permiso denegado');
  }
  return user;
}

export function permissionSlugs(user: NonNullable<Awaited<ReturnType<typeof getSessionUser>>>) {
  return user.role.permissions.map((item) => item.permission.slug);
}
