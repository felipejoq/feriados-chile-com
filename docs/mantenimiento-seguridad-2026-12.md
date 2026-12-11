# Mantenimiento de seguridad — 11 de diciembre de 2026

Base comparada: `d4a5f95833a55c1d5beebbd09b511fead324d77a` (`main`).
Alcance: dependencias, entorno de compilación y adaptación al nuevo despliegue
Cloudflare; sin cambios en datos de feriados, contenido ni lógica de negocio.

## Versiones y decisiones

| Componente | Antes | Después |
| --- | --- | --- |
| Node requerido y Workers Builds | 22.23.4 | 26.15.0 LTS |
| Astro | 7.4.7 | 7.5.1 |
| Adaptador Cloudflare | 14.4.6 | 15.0.0 |
| Integración React | 6.0.6 | 7.1.10 |
| Integración sitemap | 3.7.4 | 3.7.8 |
| Integración Nanostores/React | 1.1.0 | 2.0.1 |
| CLI de Cloudflare | Wrangler 4.158.0 | cf 1.1.0 |
| Plugin Cloudflare/Vite | transitivo | 2.0.3 explícito |
| ws | 8.21.0 | 8.23.1 |
| DOMPurify | 3.4.17 | 3.5.1 |
| css-what | 7.0.0 | 8.1.0 |

Node 26 es LTS; se fija el parche de seguridad 26.15.0 en `.nvmrc` y se limita
`engines` a la rama 26, mínimo 26.15.0. Node se usa para desarrollo y compilación;
el sitio publicado corre en el runtime administrado de Cloudflare Workers.
[Publicación oficial de seguridad de Node, 9 de diciembre](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases).

React 19.3.1, Tailwind 4.3.5, jsPDF 4.2.1 y demás dependencias directas ya estaban
actualizadas o recibieron actualizaciones transitivas en el lockfile.
`npm outdated` solo deja TypeScript 6.0.3 frente a 7.0.2: `@astrojs/check@0.9.12`
declara compatibilidad con TypeScript 5/6. No se fuerza una versión mayor fuera
de ese contrato. `npm ls` confirma un árbol sin dependencias inválidas.

El adaptador 15 requiere `cloudflare.config.ts` y `cf`; se retira `wrangler.jsonc`.
Se conservan dominio, ASSETS, fecha y flags de compatibilidad, registros y trazas.
Se desactiva la generación de tipos globales del runtime tanto en CLI como en
el plugin Vite: `HTMLRewriter.Element` entraba en conflicto con el DOM de React.
La opción `types` se tipa contra el plugin y se pasa por las opciones que el
adaptador reenvía, ya que su interfaz pública aún no la enumera.

## Avisos atendidos

La auditoría inicial contabilizaba **10 paquetes afectados: 5 high y 5 moderate**,
incluyendo cadenas de dependencias; no son diez CVE distintos. La auditoría final
completa y `--omit=dev` devuelven **0 vulnerabilidades conocidas**.

- **Astro**: [GHSA-c335-jqf9-8wmc](https://github.com/withastro/astro/security/advisories/GHSA-c335-jqf9-8wmc),
  [GHSA-3285-4h5r-3q5x](https://github.com/withastro/astro/security/advisories/GHSA-3285-4h5r-3q5x) y
  [GHSA-r7x2-725f-h4m9](https://github.com/withastro/astro/security/advisories/GHSA-r7x2-725f-h4m9):
  avisos publicados el 2 de diciembre, corregidos desde 7.4.14. Se instala 7.5.1
  y sus helpers/runtime corregidos. Se revisaron avisos oficiales además de npm audit.
- **ws**: [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr),
  agotamiento de memoria por pong automático; llega mediante las herramientas
  locales Cloudflare. Se reemplazan las versiones vulnerables del árbol.
- **DOMPurify**: [GHSA-hrxw-jjj6-2g2j](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j)
  y [GHSA-qm7q-q8h9-jg8q](https://github.com/advisories/GHSA-qm7q-q8h9-jg8q).
  Llega por jsPDF; el sitio dibuja PDF con texto y vectores, sin usar su renderizador HTML.
- **css-what**: [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4),
  [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) y
  [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff):
  escape de selectores y desbordamiento de pila al procesar estructuras profundas.
  SVGO 4.1.0 todavía solicita la rama 7. Se aplica un override **limitado al árbol
  de SVGO** a 8.1.0, sin modificar otras dependencias ni ignorar avisos.

El cambio mayor de css-what 8 es su distribución solo ESM. Node 26 permite su
carga desde los consumidores CommonJS existentes. Se verifican ambos mediante
la ruta real Astro → SVGO → css-what, además de compilar con workerd. Retirar el
override cuando SVGO incorpore una versión corregida de manera nativa.
No se ejecutó `npm audit fix --force`: sugería degradar Astro a una rama antigua.

## Evidencia de regresión

| Comprobación | Resultado |
| --- | --- |
| Línea base | 25 pruebas aprobadas y compilación previa conservada |
| Instalación limpia con `npm ci` | Correcta, sin avisos de paquetes deprecados |
| Suite actual | 28/28 aprobadas: 25 existentes y 3 de seguridad/compatibilidad SVG |
| Tipos (`npm run check`) | 76 archivos, 0 errores, 0 advertencias, 0 sugerencias |
| Compilación y simulación de despliegue | `npm run build` y `cf deploy --prebuilt --dry-run` correctos |
| Contenido prerenderizado antes/después | 31/31 páginas, ninguna diferencia en los elementos comparados |
| HTTP local sobre workerd | 31/31 rutas con 200, un H1 y canonical; JSON-LD válido; 404 real, sitemap y JS correctos |
| Portada | Navidad, 25/12/2026, faltan 14 días; estado de día no feriado |
| Búsqueda/filtros | Navidad: 1/18; búsqueda inexistente: 0/18; septiembre 2026: 2/18; septiembre 2027: 3/20 |
| Calculadora | Enero 2027: 20 días hábiles; sumar 10 desde 01/01/2027: 15/01/2027 |
| Planificador | 9 opciones sin vacaciones; 32 con hasta un día |
| Descargas desde navegador | PDF válido de una página A4; ICS con eventos 17, 18 y 19/09/2027 y fin exclusivo |
| Vista adaptable | Portada revisada a 390 × 844 y 1280 × 900, sin desborde horizontal |
| Consola del navegador durante los flujos | Sin errores ni advertencias capturados |
| Google Analytics | Sin código ni identificador GA en las 31 páginas comprobadas |

Las tres pruebas nuevas comprueban estilos y referencias de degradados en SVG,
escape de delimitadores CSS y parseo/serialización de 12.000 selectores anidados.
Con css-what 7 se reprodujeron llaves sin escapar y `RangeError: Maximum call stack
size exceeded`; con 8.1.0 ambas comprobaciones pasan.

La comparación semántica es reproducible con Python estándar:

```sh
python3 scripts/compare-built-pages.py RUTA_ASSETS_ANTERIOR .cloudflare/output/v1/workers/default/assets
```

La línea base proviene de compilar el commit indicado antes de actualizar.
El script compara texto, etiquetas, atributos relevantes, formularios, enlaces,
clases, estilos inline, metadata y JSON-LD. Excluye JavaScript, CSS compilado y
atributos de hidratación; por eso se complementa con pruebas reales de navegador.
No constituye una comparación píxel a píxel ni cubre todas las combinaciones de
navegadores, dispositivos y entradas. Cero avisos conocidos no demuestra ausencia
de vulnerabilidades desconocidas. Los datos legales conservan su revisión previa;
este mantenimiento no es una nueva auditoría jurídica del calendario.

## Reproducir validación y publicar

```sh
nvm use
npm ci
npm run generate-types
npm test
npm run validate:holidays
npm run check
npm run build
npm audit
npm audit --omit=dev
npx cf deploy --prebuilt --dry-run
```

La publicación sigue PR hacia `main`, revisión y merge. Workers Builds debe tener
`NODE_VERSION=26.15.0`, build `npm run generate-types && npm test && npm run check && npm run build`
y deploy `npx cf deploy --prebuilt`. Verificar el build asociado al commit fusionado
y el dominio público después; el éxito local no sustituye esa comprobación.
