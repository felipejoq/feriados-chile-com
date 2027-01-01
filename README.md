# 🗓️ Feriados App - Feriados de Chile

✨ [Ir a Feriados App](https://feriados-chile.com/) ✨

Feriados App es una aplicación web que muestra una colección de feriados chilenos indicando a que población afecta y el
tipo de feriado al que corresponde.

- Se puede consultar feriados por año.
- Se pueden ver los feriados especiales destacados.
- Los feriados están ordenados de menor a mayor (por fecha).

## 📋 TODO
- [x] Crear la aplicación web.
- [x] Usar colecciones de datos.
- [x] Mostrar feriados por año.
- [x] Incluir artículos informativos sobre los feriados.
- [x] Mostrar feriados destacados cuando son distintos o especiales.
- [x] Incluir un buscador de feriados.
- [x] Incluir un filtro de feriados por tipo.
- [ ] Agregar registro para recibir alertas de feriados por email.
- [ ] Agregar un calendario para elegir entre dos tipos de vistas (mensual y anual).
- [ ] ...

## 👨‍💻 Tecnologías

- [Astro](https://astro.build/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- CSS + HTML + JS
- ...

## ✔ Requisitos para desarrollo

- Node.js 26.15.1 LTS (`nvm use`)
- npm (usar el lockfile versionado)


## 📦 Instalación

```bash
# Clonar el repositorio
git clone

# Instalar dependencias
nvm use
npm ci

# Iniciar el servidor de desarrollo
npm run dev
```

## Compilar para producción

```bash
npm run build
```

## Alojamiento y publicación

El sitio se publica en Cloudflare Workers con el adaptador oficial de Astro.
Las imágenes continúan en R2. Consulta [el procedimiento de despliegue y reversión](docs/despliegue-cloudflare.md).

El flujo de publicación es crear un PR hacia `main` y hacer merge: Workers Builds
ejecuta las comprobaciones, compila y despliega automáticamente.

## Datos

Los calendarios se mantienen en `src/content/holidays_AAAA` y se contrastan con la legislación chilena y fuentes oficiales. Consulta el [procedimiento de revisión anual](docs/actualizacion-calendarios.md). Ejecuta `npm run validate:holidays` y `npm test` antes de publicar cambios.

## Información

Proyecto creado con la intención de aprender Astro, un maravilloso framwork para la creación de Páginas Web de contenidos.

⭐️ El desarrollo con Astro hasta ahora me ha parecido 10 de 10. Es muy fácil de usar y muy rápido. La documentación es muy
buena y la comunidad es muy activa. La comodidad que entrega en el desarrollo es sin duda un punto a favor.
