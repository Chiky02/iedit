'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  createRoleAction,
  createUserAction,
  deleteProductAction,
  deleteRoleAction,
  deleteUserAction,
  saveCategoryAction,
  saveProductAction,
  saveSettingsAction,
  toggleProductVisibilityAction,
  updateRoleAction,
  updateUserAction,
} from '@/app/actions';
import { CatalogSection } from './AdminPanel/CatalogSection';
import { ImportSection } from './AdminPanel/ImportSection';
import { SettingsSection } from './AdminPanel/SettingsSection';
import { UsersSection } from './AdminPanel/UsersSection';
import { RolesSection } from './AdminPanel/RolesSection';
import { AdminSidebar, type AdminSection } from './AdminSidebar';

type Role = {
  id: string;
  nombre: string;
  descripcion: string | null;
  permissions: { permission: { slug: string; descripcion: string | null } }[];
  users?: { id: string }[];
};

type Props = {
  users: { id: string; nombre: string; email: string; isActive: boolean; role: { id: string; nombre: string } }[];
  roles: Role[];
  permissions: { slug: string; descripcion: string | null }[];
  products: {
    id: string;
    nombre: string;
    descripcion: string;
    precio: number | null;
    precioTexto: string | null;
    aroma: string | null;
    ocasion: string | null;
    tamano: string | null;
    material: string | null;
    imagenUrl: string;
    destacado: boolean;
    visible: boolean;
    sortOrder: number;
    categoryId: string | null;
    categoryName: string | null;
  }[];
  categories: { id: string; nombre: string; slug: string }[];
  settings: Record<string, string>;
  currentUserPermissionSlugs: string[];
  currentUserName: string;
};

export function AdminPanel({
  users,
  roles,
  permissions,
  products,
  categories,
  settings,
  currentUserPermissionSlugs,
  currentUserName,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const canCatalog = currentUserPermissionSlugs.some((slug) => slug.startsWith('catalogo:'));
  const canImport = currentUserPermissionSlugs.includes('catalogo:import');
  const canContent = currentUserPermissionSlugs.some((slug) => slug.startsWith('contenido:') || slug === 'contacto:update');
  const canUsers = currentUserPermissionSlugs.some((slug) => slug.startsWith('usuarios:'));
  const canRoles = currentUserPermissionSlugs.some((slug) => slug.startsWith('roles:'));

  const availableSections: AdminSection[] = [
    canCatalog && 'catalogo',
    canImport && 'importar',
    canContent && 'contenido',
    canUsers && 'usuarios',
    canRoles && 'roles',
  ].filter(Boolean) as AdminSection[];

  const [activeSection, setActiveSection] = useState<AdminSection>(availableSections[0] ?? 'catalogo');

  useEffect(() => {
    const hash = window.location.hash.replace('#', '') as AdminSection;
    if (availableSections.includes(hash)) setActiveSection(hash);
    else if (availableSections.length > 0) setActiveSection(availableSections[0]);
  }, [availableSections]);

  const handleSectionChange = (section: AdminSection) => {
    setActiveSection(section);
    window.history.replaceState(null, '', `#${section}`);
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    window.setTimeout(() => setMessage(null), 5000);
  };

  return (
    <div className="admin-shell flex min-h-screen overflow-x-hidden">
      <AdminSidebar activeSection={activeSection} onSectionChange={handleSectionChange} allowedSections={availableSections} />
      <div className="min-w-0 flex-1 lg:ml-64">
        <main className="min-w-0 max-w-full p-4 pt-20 lg:p-8">
          <div className="admin-card mb-8 p-4 sm:p-6 lg:p-8">
            <p className="section-kicker">Panel administrativo</p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl">Hola, {currentUserName}</h1>
            <p className="mt-2 max-w-2xl text-sm text-[#6d6258]">
              Sube imágenes al catálogo, importa productos, edita el WhatsApp y administra roles con permisos.
            </p>
          </div>

          {message ? (
            <div
              className={`mb-6 rounded-3xl border px-5 py-4 text-sm ${
                message.type === 'success' ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-rose-300 bg-rose-50 text-rose-800'
              }`}
            >
              {message.text}
            </div>
          ) : null}

          {activeSection === 'catalogo' && canCatalog ? (
            <CatalogSection
              products={products}
              categories={categories}
              canCreate={currentUserPermissionSlugs.includes('catalogo:create')}
              canUpdate={currentUserPermissionSlugs.includes('catalogo:update')}
              canDelete={currentUserPermissionSlugs.includes('catalogo:delete')}
              canUpload={currentUserPermissionSlugs.includes('media:upload')}
              isPending={isPending}
              onSubmit={(form) =>
                new Promise((resolve) => {
                  startTransition(async () => {
                    const result = await saveProductAction(form);
                    if (result.error) {
                      showMessage('error', result.error);
                      resolve(false);
                    } else {
                      showMessage('success', form.id ? 'Producto actualizado' : 'Producto creado');
                      router.refresh();
                      resolve(true);
                    }
                  });
                })
              }
              onDelete={(id) => {
                if (!confirm('¿Eliminar este producto?')) return;
                startTransition(async () => {
                  const result = await deleteProductAction(id);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', 'Producto eliminado');
                    router.refresh();
                  }
                });
              }}
              onToggleVisibility={(id) => {
                startTransition(async () => {
                  const result = await toggleProductVisibilityAction(id);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', result.visible ? 'Producto activado' : 'Producto desactivado');
                    router.refresh();
                  }
                });
              }}
              onCreateCategory={(nombre) => {
                startTransition(async () => {
                  const result = await saveCategoryAction(nombre);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', 'Categoría guardada');
                    router.refresh();
                  }
                });
              }}
            />
          ) : null}

          {activeSection === 'importar' && canImport ? <ImportSection /> : null}

          {activeSection === 'contenido' && canContent ? (
            <SettingsSection
              settings={settings}
              canContact={currentUserPermissionSlugs.includes('contacto:update')}
              canContent={currentUserPermissionSlugs.includes('contenido:update')}
              isPending={isPending}
              onSubmit={(values) => {
                startTransition(async () => {
                  const result = await saveSettingsAction(values);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', 'Contenido actualizado');
                    router.refresh();
                  }
                });
              }}
            />
          ) : null}

          {activeSection === 'usuarios' && canUsers ? (
            <UsersSection
              users={users}
              roles={roles}
              isPending={isPending}
              onSubmit={(form) => {
                startTransition(async () => {
                  const result = form.id
                    ? await updateUserAction(form.id, form.nombre, form.email, form.roleId, form.isActive, form.password)
                    : await createUserAction(form.nombre, form.email, form.password, form.roleId);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', form.id ? 'Usuario actualizado' : 'Usuario creado');
                    router.refresh();
                  }
                });
              }}
              onDelete={(id) => {
                if (!confirm('¿Eliminar este usuario?')) return;
                startTransition(async () => {
                  const result = await deleteUserAction(id);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', 'Usuario eliminado');
                    router.refresh();
                  }
                });
              }}
              onEdit={() => {}}
            />
          ) : null}

          {activeSection === 'roles' && canRoles ? (
            <RolesSection
              roles={roles}
              permissions={permissions}
              isPending={isPending}
              onSubmit={(form) => {
                startTransition(async () => {
                  const result = form.id
                    ? await updateRoleAction(form.id, form.nombre, form.descripcion, form.permissions)
                    : await createRoleAction(form.nombre, form.descripcion, form.permissions);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', form.id ? 'Rol actualizado' : 'Rol creado');
                    router.refresh();
                  }
                });
              }}
              onDelete={(id) => {
                if (!confirm('¿Eliminar este rol?')) return;
                startTransition(async () => {
                  const result = await deleteRoleAction(id);
                  if (result.error) showMessage('error', result.error);
                  else {
                    showMessage('success', 'Rol eliminado');
                    router.refresh();
                  }
                });
              }}
            />
          ) : null}

          {availableSections.length === 0 ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
              No tienes permisos suficientes para ver ninguna sección del panel.
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
