# Despliegue en Cloudflare

## Arquitectura

- Worker: `feriados-chile`, cuenta Personal Account.
- Dominio de producción: `https://feriados-chile.com`.
- Dirección técnica: `https://feriados-chile.felpe-an.workers.dev`.
- Astro prerenderiza los artículos y archivos anuales. Workers genera la portada sin caché en cada solicitud y ejecuta las islas de servidor, las acciones y el 404.
- Se conserva `America/Santiago` para las fechas calculadas en cada solicitud.
- Imágenes: bucket R2 `feriados-chile`, dominio `media.feriados-chile.com`.
- No se requieren bases de datos, sesiones, KV ni Cloudflare Images. Las imágenes de Astro se optimizan al compilar.
- `assets.htmlHandling: drop-trailing-slash` conserva las URLs canónicas sin barra final.
- Los registros están habilitados; las trazas tienen muestreo del 10 %.

## Desarrollo y comprobaciones

Usar Node 26.15.1 LTS (`nvm use`) y las versiones de `package-lock.json`.

```sh
npm ci
npm run generate-types
npm test
npm run check
npm run build
npx cf deploy --prebuilt --dry-run
```

`npm run dev` sirve el proyecto con el entorno de Cloudflare. `npm run preview`
permite revisar la compilación local. Los tipos generados se excluyen de Git;
`--include-runtime=false` evita mezclar los tipos DOM del navegador con los
tipos globales del runtime de Workers en los componentes React. La misma opción
se mantiene en el plugin Vite a través del adaptador, porque Astro regenera esos
tipos al comprobar, desarrollar y compilar. Node es el entorno de compilación;
el sitio publicado se ejecuta en el runtime administrado de Cloudflare Workers.

## Publicación automática

Workers Builds está conectado a `felipejoq/feriados-chile-com`, rama `main`.
Crear un PR, revisar las comprobaciones y hacer merge.

- Build: `npm run generate-types && npm test && npm run check && npm run build`.
- Deploy: `npx cf deploy --prebuilt`.
- Variable de compilación: `NODE_VERSION=26.15.1`.
- El token de despliegue se administra en Cloudflare, nunca en el repositorio.

Para una publicación manual autorizada: `npm run deploy` con `cf auth login` completado
en la cuenta indicada en `cloudflare.config.ts`.

Antes de dar una publicación por terminada, comprobar el estado del build y la
URL pública: portada y estado de hoy, filtros, años, calculadoras, PDF/ICS,
imágenes R2, sitemap, canonical y una ruta inexistente que devuelva 404.

## Migración desde Railway

La migración retira el adaptador de Node y el Dockerfile del alojamiento anterior.
Esta rama compila para Workers; no debe continuar desplegándose en Railway.
El usuario eliminó el servicio anterior de Railway tras verificar Cloudflare.
Railway ya no está disponible como respaldo.

Para revertir solamente código dentro de Cloudflare, utilizar una versión anterior
verificada del mismo Worker; los cambios de dominio o de configuración externa
deben revisarse por separado.
