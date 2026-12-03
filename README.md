# ANTOJO · Cocina urbana

Base inicial de una tienda de comidas rápidas construida con React, TypeScript, Vite y Supabase. La marca es provisional y se puede cambiar desde los textos/identidad del frontend cuando se defina el nombre definitivo.

## Estado de esta entrega

- [x] Identidad visual original y storefront responsive.
- [x] Catálogo y categorías consultados desde Supabase.
- [x] Búsqueda y filtro por categoría.
- [x] Carrito con cantidades y cálculo de subtotal.
- [x] Checkout conectado a una función SQL que calcula precios en servidor.
- [x] Esquema inicial con RLS y rol administrativo.
- [ ] Panel de administración (siguiente etapa).
- [ ] Gestión de imágenes con Supabase Storage.
- [ ] Estados de pedido, notificaciones y seguimiento.
- [ ] Integración de WhatsApp y configuración de operación/domicilios.

No se incluyen productos de demostración: el catálogo se muestra vacío hasta que se conecte y alimente la base de datos.

## Requisitos

- Node.js 20.19+ o 22.12+
- Proyecto Supabase

## Desarrollo local

```bash
npm install
cp .env.example .env
npm run dev
```

Completa `.env` con:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (clave publicable/anon del proyecto; nunca uses la service role en el navegador).

## Base de datos

1. Abre Supabase Dashboard > SQL Editor.
2. Ejecuta el contenido de `supabase/schema.sql`.
3. Crea el primer usuario desde Supabase Authentication.
4. Obtén el UUID del usuario y ejecuta en SQL Editor:

```sql
insert into public.admin_users (user_id)
values ('UUID-DEL-USUARIO-AQUI');
```

5. Agrega categorías y productos reales en las tablas `categories` y `products`.

La función `place_order` calcula importes a partir de los precios almacenados, en lugar de aceptar el total del navegador. La tabla `orders` no permite inserciones públicas directas; el checkout usa la función controlada.

## Compilar

```bash
npm run build
```

## Seguridad y despliegue

Configura las variables de entorno en el proveedor de hosting. No publiques archivos `.env`, claves service-role ni credenciales. Antes de operar en producción deben completarse y probarse el panel de administración, políticas RLS, reglas de negocio, datos de contacto, cobertura y tarifas de entrega.
