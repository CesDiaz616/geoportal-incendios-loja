# Geoportal de incendio forestal · Loja 2024–2025

Visor público que compara dos ortofotos de dron de una ladera incendiada al sur
de Loja, Ecuador: el vuelo de **2024** (superficie afectada) y el de **2025**
(revegetación). El mapa abre en modo cortina y permite ver cada año por
separado.

- Sitio: **https://geoportal-incendios-loja.vercel.app**
- Código: **https://github.com/CesDiaz616/geoportal-incendios-loja**
- Datos: ortofotos RGB de ~5 cm/píxel servidas por **Ellipsis Drive**.
- Escena: ≈ 46 ha entre 2.240 y 2.496 m s. n. m.

## Qué incluye

- Mapa Leaflet con fondo satelital de Esri.
- **Cortina comparativa** 2024 ↔ 2025, arrastrable con ratón, dedo o teclado
  (`←`/`→`, `Inicio`/`Fin`).
- Vistas individuales por año y botón «Ver todo».
- Ficha del sitio y advertencia de alcance: no hay fecha exacta de vuelo,
  atributos ni perímetro oficial del incendio.
- Proxy propio de teselas: el navegador nunca recibe la URL del servicio, y las
  respuestas se cachean un año en el CDN.

## Estructura

```
Incendios/
├── web/
│   ├── src/app/api/tiles/[anio]/[z]/[x]/[y]/route.ts   Proxy WMTS con caché
│   ├── src/components/Mapa.tsx                         Leaflet + cortina
│   ├── src/components/Visor.tsx                        Estado y cabecera
│   ├── src/components/Ficha.tsx                        Ficha del sitio
│   └── src/lib/sitio.ts                                Capas, límites y ficha
└── README.md
```

## Cómo funciona

El servicio de origen es un WMTS 1.0.0 (`EPSG:3857`, teselas de 256 px, zoom
0–22) con dos capas `rgb`, una por año. El sitio no consulta ese servicio desde
el navegador: pide `/api/tiles/<año>/<z>/<x>/<y>` y la ruta del servidor arma la
petición `GetTile`, valida los índices y devuelve el PNG con caché inmutable.

Consecuencias: no hay credenciales en el cliente, no se depende de que el
servicio permita CORS y se evita su `cache-control: no-store`.

La cortina usa **dos mapas Leaflet sincronizados** (uno por año) y recorta la
caja que envuelve al de 2025. No se recortan los paneles internos de Leaflet
porque miden 0 × 0: un `clip-path` en porcentaje los dejaría vacíos.

## Puesta en marcha

```bash
cd web
npm install
npm run dev        # http://localhost:3200
npm run build
npm run lint
```

`WMS_TOKEN` es opcional (ver `web/.env.example`). Vive sólo en el servidor: en
local, en `web/.env.local`; en Vercel, como variable de entorno del proyecto.

## Publicación

- Proyecto de Vercel con **raíz `web/`**. `npm run build` es el comando de build.
- Cualquier push a `main` vuelve a publicar.
- No hay base de datos ni tareas programadas: el sitio es estático salvo el
  proxy de teselas.

## Alcance y límites

- El servicio no publica la fecha de cada vuelo ni metadatos de la cámara.
- No hay NIR: no se calcula severidad (dNBR) ni superficies quemadas.
- La superficie indicada (≈ 46 ha) es la de la escena fotografiada, no la del
  incendio.
- Los originales pesados no se versionan: sólo se publican las teselas del
  servicio.
