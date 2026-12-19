# Aroma Moments

Landing comercial para la venta de velas aromáticas, recuerdos personalizados y detalles para eventos. Incluye catálogo público, panel admin con roles y almacenamiento de imágenes en PostgreSQL.

## Qué incluye
- Landing responsive con logo, catálogo, eventos, preguntas frecuentes y WhatsApp
- Número principal editable: `300 2834099`
- Panel admin para productos, importación masiva, textos, contacto, usuarios y roles
- Subida de imágenes al storage de la base (`MediaAsset`)
- Importación Excel con plantilla descargable y carga de varias imágenes a la vez
- Autenticación JWT con cookies HTTP-only
- Roles `admin`, `editor` y `catalogo`

## Configuración local
1. Copia el archivo de ambiente:
   ```bash
   cp .env.example .env
   ```
2. Completa `DATABASE_URL`, `DIRECT_URL` y `AUTH_SECRET`.
3. Instala dependencias:
   ```bash
   npm install
   ```
4. Aplica migraciones y seed:
   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   ```
5. Inicia la app:
   ```bash
   npm run dev
   ```

## Acceso admin
- Email: `admin@aromamoments.com`
- Password: `admin123`

Cambia la contraseña después del primer ingreso.

## Permisos
- `catalogo:*` y `media:upload`: productos e imágenes
- `catalogo:import`: Excel e importación masiva
- `contenido:update`: textos de la landing
- `contacto:update`: WhatsApp y datos de contacto
- `usuarios:*` y `roles:*`: administración de acceso

## Storage
Las imágenes subidas desde el admin se guardan en la tabla `MediaAsset` y se sirven en `/api/media/[id]`. Así el catálogo funciona en Vercel sin depender de un disco local.

## Comandos útiles
- `npm run dev`
- `npm run build`
- `npm run prisma:seed`
