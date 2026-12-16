export const SERVICIO_ID = "af3698a9-2ef8-4dd4-852b-80b3ee1741c9";

/** Capas publicadas por el servicio (WMTS/WMS de Ellipsis Drive). */
export const CAPAS = {
  "2024": {
    id: "fd3e93d1-8d2e-45a2-af5c-561221303130_0dd3a543-efd5-44b2-95e3-6ba232a2d300",
    titulo: "2024",
    descripcion: "Ortofoto posterior al incendio",
  },
  "2025": {
    id: "8ea91e49-c089-4e06-b9bb-5bb861730cfd_0dd3a543-efd5-44b2-95e3-6ba232a2d300",
    titulo: "2025",
    descripcion: "Ortofoto con revegetación",
  },
} as const;

export type Anio = keyof typeof CAPAS;
export type Modo = "comparar" | Anio;

export const ANIOS = Object.keys(CAPAS) as Anio[];

/** Encuadre de cada vuelo, en grados (EPSG:4326). */
export const LIMITES: Record<Anio, [[number, number], [number, number]]> = {
  "2024": [
    [-4.0375123, -79.1922],
    [-4.0310173, -79.18569],
  ],
  "2025": [
    [-4.037432, -79.19201],
    [-4.031352, -79.18592],
  ],
};

/** Unión de los dos vuelos: es la vista inicial del mapa. */
export const LIMITES_UNION: [[number, number], [number, number]] = [
  [
    Math.min(LIMITES["2024"][0][0], LIMITES["2025"][0][0]),
    Math.min(LIMITES["2024"][0][1], LIMITES["2025"][0][1]),
  ],
  [
    Math.max(LIMITES["2024"][1][0], LIMITES["2025"][1][0]),
    Math.max(LIMITES["2024"][1][1], LIMITES["2025"][1][1]),
  ],
];

export const FICHA = {
  lugar: "Ladera al sur de Loja (sector Los Rosales – PREDESUR)",
  ciudad: "Loja, Ecuador",
  centro: "-4,0343 / -79,1890",
  superficie: "≈ 46 ha (0,46 km²)",
  resolucion: "≈ 5 cm por píxel",
  relieve: "2.240 – 2.496 m s. n. m.",
  fuente: "Ortofotos RGB servidas por Ellipsis Drive",
  proyeccion: "Servicio en EPSG:3857; originales en EPSG:4326",
} as const;
