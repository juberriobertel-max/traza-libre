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

Abre el sitio con `?ads=preview` para ver los espacios sin cargar publicidad. El encabezado del catálogo comparte ubicación entre el banner de 728 × 90 en escritorio y el de 320 × 50 en móvil. El rectángulo de 300 × 250 va después del catálogo y el Native Banner opcional después de Proyectos.

Para conectar Adsterra, crea una unidad por formato y guarda cada fragmento de código en su propio documento HTML del sitio, sin márgenes. Configura la ruta de cada documento en `ads.js`. Prueba la integración de cada formato en el navegador antes de poner `enabled` en `true` para producción. Las rutas vacías se omiten. Consulta las [reglas de uso comercial de Vercel](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage) antes de monetizar. Hobby se reserva a usos personales no comerciales.

Las imágenes de las familias se obtuvieron del modelo 3D de los archivos correspondientes.
