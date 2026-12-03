# Traza Libre

Biblioteca bilingüe de familias gratuitas para Revit 2026 y recursos para estudiantes y profesionales de arquitectura. Incluye archivos RFA descargables, fichas, un estudio conceptual y guías.

## Vista previa

Sirve esta carpeta mediante un servidor HTTP estático, por ejemplo `python -m http.server 8080`, y abre `http://localhost:8080`. El sitio no requiere un paso de compilación ni dependencias de npm.

## Añadir una familia

1. Coloca el archivo RFA en `familias/` y su imagen WebP en `assets/`.
2. Añade la ficha bilingüe en `catalogue.js` con el identificador de la imagen, la versión de Revit, las dimensiones en metros y la categoría.
3. Registra el tamaño del archivo en bytes en `file-sizes.js`.
4. Prueba la búsqueda, la ficha y la descarga antes de publicar.

## GitHub y Vercel

Importa el repositorio desde Vercel con el preset **Other**. Incluye `vercel.json` para servir el catálogo estático y entregar los RFA como adjuntos.

## Publicidad

Abre el sitio con `?ads=preview` para ver los espacios sin cargar publicidad. El catálogo muestra un banner de 728 × 90 en escritorio o de 320 × 50 en móvil. El rectángulo de 300 × 250 va debajo del botón de descarga de cada ficha. La Social Bar se carga en la portada del catálogo.

Los banners se cargan en `publicidad-marco.html`, con un iframe por unidad. El código de la Social Bar y el interruptor `adsEnabled` están en `ad-units.js`. Las solicitudes publicitarias se habilitan en `https://traza-libre.pages.dev`.

Las imágenes de las familias se obtuvieron del modelo 3D de los archivos correspondientes.
