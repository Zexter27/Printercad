# PRINTERCAD

Sitio web comercial responsive construido con React, TypeScript, Vite, Three.js, React Three Fiber, GSAP y Tailwind CSS.

## Ejecutar

```bash
npm install
npm run dev
```

Producción:

```bash
npm run build
npm run preview
```

## Docker y Render

La imagen compila el sitio y lo sirve con Nginx; el servidor respeta la variable `PORT` que configura Render y admite rutas SPA.

Para probarla localmente:

```bash
docker build -t printercad .
docker run --rm -p 10000:10000 -e PORT=10000 printercad
```

En Render, crea un servicio web de tipo **Docker** desde este repositorio. Render detectará el `Dockerfile` de la raíz y proporcionará el puerto de escucha mediante `PORT`.

## Contenido comercial

Los datos centrales de WhatsApp, dirección y horarios están en `src/data/business.ts`.
Los servicios están en el mismo archivo.

## Fotografías reales

La galería usa las fotografías actuales de `public/gallery/`:

1. Añade o reemplaza imágenes en esa carpeta, preferiblemente en WebP o AVIF.
2. Actualiza `galleryItems` en `src/App.tsx` con la ruta, texto alternativo y descripción de cada foto.
3. Usa únicamente fotografías de trabajos reales y conserva textos alternativos descriptivos.

## Logotipo original

El logotipo original está en `public/logo.png` y se usa en el navbar flotante y el footer. El componente `Brand` de `src/App.tsx` lo muestra conservando sus proporciones.
La textura del plano arquitectónico impreso en el modelo 3D se genera en `src/components/Three/PrintedPlanTexture.ts`.

## Modelo 3D y animación

El GLB local en `public/models/plotter-t250.glb` se carga de forma diferida en el Hero.
El progreso del papel y el movimiento del rollo responden al scroll mediante GSAP ScrollTrigger. El plotter reacciona al puntero en escritorio y queda al lado del texto del Hero; en móvil se mantiene debajo del titular. La malla técnica del fondo también acompaña el movimiento del puntero, y el frontal del plotter incluye franjas CMYK.
