# Traza Libre

Biblioteca bilingüe de familias gratuitas para Revit 2026 y recursos para estudiantes y profesionales de arquitectura. Incluye archivos RFA descargables, fichas, un estudio conceptual y guías.

## Vista previa

Ejecuta `npm run build` y sirve `pages-output/` mediante un servidor HTTP. El despliegue de Cloudflare Pages usa `TRAZA_ORIGIN=https://traza-libre.pages.dev` y la rama `cloudflare-pages`.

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

## Demanda y novedades

Vincula una base de D1 como `TRAZA_DB` en Cloudflare Pages y aplica `scripts/traza-schema.sql`. Las descargas cuentan clics en los enlaces .RFA. La portada prioriza los últimos 30 días. Consulta las solicitudes desde la tabla privada `family_requests`.

Para la siguiente tanda de familias, cruza solicitudes por versión con las carencias del buscador. 70/20/10 es un reparto orientativo. La primera tanda puede consistir en las tres familias con más demanda verificada.

```sql
SELECT term, COUNT(*) AS total
FROM events
WHERE event = 'search' AND zero_results = 1 AND category = 'all'
  AND created_at >= datetime('now', '-28 days')
GROUP BY term ORDER BY total DESC LIMIT 25;
```

Para futuras familias registra `addedOn` en formato `AAAA-MM-DD`. Las imágenes verificadas `-planta.webp`, `-alzado.webp` y `-detalle.webp` se incorporan automáticamente. Registra las revisiones de cada archivo en `updatedOn`.

Los visitantes pueden seguir `/novedades.xml` por RSS. Configura el secreto `BUTTONDOWN_API_KEY` para activar la suscripción confirmada. En el proveedor, elige el resumen semanal del RSS para enviar cuando haya familias nuevas.

## Avisos de «Pide una familia»

Para activar los avisos en producción, define el secreto `REQUEST_NTFY_CONFIG` en Cloudflare Pages. Usa un JSON con `topic` (un nombre aleatorio para el canal de ntfy) y `dashboard` (el enlace HTTPS a la vista privada de solicitudes en Cloudflare). El formulario registra la solicitud en D1 antes de enviar un aviso genérico. Si ntfy falla, la solicitud queda guardada. El aviso incluye el enlace al panel y omite lo que escribió el visitante.
