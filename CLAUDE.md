@AGENTS.md

# one-cars-trash

...is another car's treasure. Marketplace de dos vías para repuestos usados: el comprador busca entre piezas publicadas o publica lo que necesita, y los vendedores (hueseras) le cotizan.

Proyecto personal de portafolio, hecho por una persona en su tiempo libre. Si luego genera ingresos, mejor. Mercado piloto: Santa Ana, El Salvador.

## Flujo principal

1. El comprador escribe la pieza en un solo buscador.
2. Si hay resultados, ve la pieza y contacta al vendedor por WhatsApp (enlace `wa.me`).
3. Si no hay, esa misma búsqueda se convierte en un pedido.
4. Los vendedores que manejan esa marca ven el pedido y cotizan: precio, foto y estado.
5. El comprador compara cotizaciones y abre WhatsApp con la que prefiera.
6. El vendedor puede dejar publicada una cotización que no se vendió. Así se llena el catálogo.

Usuarios: comprador, vendedor y administrador.

## Stack

Base:

- Next.js 16 (App Router) y TypeScript
- Tailwind CSS y shadcn/ui
- PostgreSQL en Neon
- Drizzle ORM, versión estable (no la v1 mientras sea release candidate)
- `pg_trgm` para búsqueda tolerante a errores de escritura
- Better Auth, con Google al inicio
- Zod para validación
- Vercel para hosting

Después, cuando lo básico funcione:

- Cloudflare R2 para fotos
- AI SDK: texto libre a marca, modelo, año, pieza y lado (`generateText` con `Output.object`; `generateObject` está obsoleto)
- Vitest y Playwright
- GitHub Actions
- Sentry
- Código de verificación por teléfono (plugin de Better Auth)

## Orden de construcción

1. Base del proyecto: Next.js, shadcn/ui, Neon, Drizzle, Better Auth y primer despliegue.
2. Pedidos y cotizaciones.
3. Panel de administración sencillo.
4. Buscador y publicaciones, reutilizando los datos de las cotizaciones.
5. Fotos, IA, pruebas y CI.

## Fuera de alcance por ahora

- Pagos, envíos, comisiones y chat interno
- App nativa
- WebSockets o SSE: para cotizaciones nuevas, consultar cada 15 a 20 segundos
- PostGIS: por ahora basta con el municipio
- API de WhatsApp: solo enlaces `wa.me`

## Reglas

- Diseñar primero para celular. Un vendedor debe poder cotizar en unos 20 segundos.
- Interfaz en español. Código, commits y README en inglés.
- Validar con Zod en el servidor toda entrada del usuario.
- Comprobar permisos en el servidor, no solo ocultar botones.
- No mostrar teléfonos en páginas públicas ni a usuarios sin sesión.
- Nunca subir `.env` ni claves. Mantener un `.env.example` sin valores reales.
- Cambios de esquema siempre con migraciones de Drizzle.
- Consultar la documentación actual (Context7, si está disponible) antes de usar la API de una librería.
- No agregar dependencias ni servicios nuevos sin preguntar.

## Flujo de Git

- Cada cambio nuevo va en su propia rama, nunca directo en `main`. Las correcciones de un trabajo en curso siguen en su misma rama.
- Antes de crear la rama, partir siempre de lo más reciente: `git switch main && git pull --ff-only`.
- Nombre de la rama: `<tipo>/<descripción-corta>`, en inglés, minúsculas y con guiones. Ejemplo: `feat/quote-form`.
- Mensajes de commit con [Conventional Commits](https://www.conventionalcommits.org): `<tipo>(<alcance opcional>): <descripción>`. Ejemplo: `feat(quotes): add price field`.
- Tipos, para ramas y commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Hacer commits durante el trabajo, sin preguntar, cada vez que haya un avance considerable y coherente. No acumular todo en un solo commit al final.
- Al terminar, hacer push de la rama sin preguntar.

## Notas técnicas

- TypeScript se queda en 6.0.x: `typescript-eslint` y `eslint-config-next` todavía no admiten la 7.
- Cache Components está activo: leer la sesión, cookies o `searchParams` siempre dentro de `<Suspense>`.
- `src/db/schema/auth.ts` lo genera Better Auth. Tras cambiar `src/lib/auth.ts`: `npx auth@latest generate --config src/lib/auth.ts --output src/db/schema/auth.ts` y luego `npm run db:generate`.
- El driver `neon-http` no admite transacciones interactivas; para escrituras atómicas usar `db.batch()`.

## Estado

Paso 1 en curso: base del proyecto lista en el código. Falta crear la base de datos en Neon, las credenciales de Google y el primer despliegue en Vercel. Actualizar esta sección al avanzar.
