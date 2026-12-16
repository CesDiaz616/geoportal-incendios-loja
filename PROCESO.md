# PROCESO — Geoportal de incendio forestal (Loja, Ecuador)

Bitácora de decisiones y verificaciones. Cada afirmación está comprobada con una
petición real al servicio o con una medición sobre la captura del sitio.

- Sitio: https://geoportal-incendios-loja.vercel.app
- Código: https://github.com/CesDiaz616/geoportal-incendios-loja

## 1. Objetivo

Publicar un visor público que compare las dos ortofotos disponibles de una
ladera incendiada al sur de Loja: 2024 y 2025. Sin cuentas, sin base de datos.

## 2. Origen de los datos

- Servicio WMS/WMTS 1.3.0 «Incendio» de Ellipsis Drive,
  id `af3698a9-2ef8-4dd4-852b-80b3ee1741c9`.
- Dos capas ráster RGB, una por año, `queryable=1`, estilo `default`.
- Único CRS: **EPSG:3857**. Pedir `EPSG:4326` responde
  `400 bbox coordinates are inverted`.
- `GetMap` acepta como máximo 1024 × 1024 px (2048 devuelve `400`).
- `GetFeatureInfo` sólo devuelve el color medio del píxel: no hay atributos, así
  que no hay ventanas emergentes de datos.
- Extensión de cada vuelo ≈ 678 × 679 m (≈ 46 ha), centro −4,0343 / −79,1890.

Comprobado: **el servicio entrega las teselas sin token**; con y sin token los
bytes son idénticos. Aun así el proxy acepta `WMS_TOKEN` por si el servicio
cambia, y nunca expone la URL de origen al navegador.

## 3. Decisiones técnicas

| Decisión | Motivo |
|---|---|
| Teselas WMTS, no `GetMap` | `GetMap` a 700 px pesa ~1 MB por vista y está limitado a 1024 px; las teselas de 256 px se cachean y se piden sólo las visibles. |
| Proxy `GET /api/tiles/<año>/<z>/<x>/<y>` | El origen responde `cache-control: no-store` (~0,5 s por tesela) y no permite cachear en el CDN. El proxy valida índices y responde con caché de un año. |
| Sin PostGIS/Supabase | No hay entidades ni consultas espaciales: no aportaría nada y añadiría la pausa por inactividad. |
| Dos mapas Leaflet sincronizados | Ver §4: recortar el panel interno de Leaflet deja el mapa vacío. |
| `zoomSnap` entero y `fitBounds` | Evita el zoom fraccionario, que produce costuras de 1 px entre teselas. |

## 4. Error encontrado y corregido

La primera versión usaba un solo mapa y recortaba con `clip-path: inset(0 0 0 50%)`
el panel `orto2025`. En pantalla parecía funcionar, pero la mitad derecha no era
2025 sino otra vez 2024: **los paneles de Leaflet miden 0 × 0**, así que el
recorte en porcentaje los dejaba vacíos y sólo se veía la capa de abajo.

Detección: se midió el exceso de verde (ExG = 2G − R − B) de cada mitad de la
captura y se comparó con las vistas individuales.

| Mitad de la captura | Antes | Después | Vista 2024 | Vista 2025 |
|---|---:|---:|---:|---:|
| Izquierda | 25,6 | 33,2 | 33,3 | 38,2 |
| Derecha | **4,3** | 30,6 | 21,4 | **30,6** |

Corrección: dos mapas con la misma vista (uno por año) y el recorte aplicado a la
caja que envuelve al mapa de 2025, que sí tiene tamaño real. Verificado después:
la mitad derecha coincide exactamente con la vista de 2025.

## 5. Verificación

- `npm run lint` sin avisos, `npm run build` correcto (portada estática, ruta de
  teselas dinámica).
- Proxy local: 200 `image/png`; 404 con año inexistente y con tesela fuera de
  rango; `Cache-Control` de un año.
- Producción: portada 200, teselas 200 con `X-Vercel-Cache: HIT` (respuesta
  servida desde el CDN, no desde el origen), 404 con año inválido.
- Navegador: 12 teselas propias + 12 del fondo satelital cargadas, sin errores de
  consola ni imágenes rotas.
- Cortina: teclado (`→` lleva de 50 a 74) y arrastre con puntero (50 → 72, con el
  recorte coherente en `inset(0 28% 0 0)`).

## 6. Límites conocidos

- El servicio no publica la fecha de cada vuelo ni metadatos de cámara.
- No hay banda infrarroja: no se calcula severidad (dNBR) ni superficie quemada.
- Las 46 ha son la superficie fotografiada, no la del incendio.
- El fondo satelital de Esri muestra una costura de mosaico a ciertos niveles de
  zoom; es del proveedor del fondo, no de las ortofotos (comprobado ocultando las
  capas propias).

## 7. Publicación

- Repositorio público `CesDiaz616/geoportal-incendios-loja`, rama `main`.
- Proyecto de Vercel con raíz `web/`, framework Next.js detectado; cada push a
  `main` genera un despliegue de producción (comprobado con el commit `e917f00`).
- Dominio de producción: `geoportal-incendios-loja.vercel.app`.

## 8. Pendientes

- Pedir al autor de los vuelos las fechas de captura y el nombre oficial del
  sector, para reemplazar las estimaciones de la ficha.
- Si aparecen datos vectoriales (perímetro del incendio, parcelas), pasan a ser
  capas GeoJSON estáticas; no hace falta base de datos para eso.
