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

El bloque de Asterra se controla desde `catalogue.js`. Para activarlo, define una URL HTTPS y el texto en español e inglés antes de cambiar `active` a `true`. La primera versión lo mantiene desactivado. Consulta las [reglas de uso comercial de Vercel](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage) antes de monetizar. Hobby se reserva a usos personales no comerciales.

Las imágenes de las familias se obtuvieron del modelo 3D de los archivos correspondientes.
