"use client";

import { useCallback, useEffect, useRef } from "react";
import type * as Leaflet from "leaflet";
import { LIMITES_UNION, type Modo } from "@/lib/sitio";

type Props = {
  modo: Modo;
  corte: number;
  onCorte: (valor: number) => void;
  encuadrar: number;
};

const FONDO =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const MIN_CORTE = 4;
const MAX_CORTE = 96;
const ATRIBUCION_FONDO = "Fondo: Esri, Maxar, Earthstar Geographics";
const ATRIBUCION_ORTO = "Ortofotos: Ellipsis Drive";

export default function Mapa({ modo, corte, onCorte, encuadrar }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const caja2024 = useRef<HTMLDivElement>(null);
  const caja2025 = useRef<HTMLDivElement>(null);
  const nodo2024 = useRef<HTMLDivElement>(null);
  const nodo2025 = useRef<HTMLDivElement>(null);
  const mapa2024 = useRef<Leaflet.Map | null>(null);
  const mapa2025 = useRef<Leaflet.Map | null>(null);
  const modoRef = useRef(modo);
  const corteRef = useRef(corte);
  const onCorteRef = useRef(onCorte);
  const primeraVista = useRef(true);

  useEffect(() => {
    modoRef.current = modo;
  }, [modo]);

  useEffect(() => {
    corteRef.current = corte;
  }, [corte]);

  useEffect(() => {
    onCorteRef.current = onCorte;
  }, [onCorte]);

  /**
   * El recorte se aplica a la caja que envuelve cada mapa, no a los paneles
   * internos de Leaflet: esos paneles miden 0 x 0 y un clip en porcentaje los
   * dejaría vacíos.
   */
  const aplicarRecorte = useCallback(() => {
    const a = caja2024.current;
    const b = caja2025.current;
    if (!a || !b) return;

    const actual = modoRef.current;
    const valor = Math.min(MAX_CORTE, Math.max(MIN_CORTE, corteRef.current));

    if (actual === "comparar") {
      a.style.clipPath = `inset(0 ${100 - valor}% 0 0)`;
      b.style.clipPath = "none";
    } else if (actual === "2024") {
      a.style.clipPath = "none";
      b.style.clipPath = "inset(0 0 0 100%)";
    } else {
      a.style.clipPath = "inset(0 0 0 100%)";
      b.style.clipPath = "none";
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    let observador: ResizeObserver | null = null;

    void (async () => {
      const L = (await import("leaflet")).default;
      if (
        !vigente ||
        mapa2024.current ||
        !contenedor.current ||
        !nodo2024.current ||
        !nodo2025.current
      )
        return;

      const base: Leaflet.MapOptions = {
        zoomControl: false,
        minZoom: 11,
        maxZoom: 21,
        wheelPxPerZoomLevel: 90,
      };

      const a = L.map(nodo2024.current, base);
      const b = L.map(nodo2025.current, base);

      const fondo = (mapa: Leaflet.Map) =>
        L.tileLayer(FONDO, {
          maxZoom: 21,
          attribution: ATRIBUCION_FONDO,
        }).addTo(mapa);

      fondo(a);
      fondo(b);

      L.tileLayer("/api/tiles/2024/{z}/{x}/{y}", {
        minZoom: 0,
        maxZoom: 21,
        keepBuffer: 3,
        attribution: ATRIBUCION_ORTO,
      }).addTo(a);

      L.tileLayer("/api/tiles/2025/{z}/{x}/{y}", {
        minZoom: 0,
        maxZoom: 21,
        keepBuffer: 3,
        attribution: ATRIBUCION_ORTO,
      }).addTo(b);

      // Los dos mapas comparten vista: el de arriba manda y el de abajo sigue.
      let bloqueo = false;
      const seguir = (origen: Leaflet.Map, destino: Leaflet.Map) => {
        const sincronizar = () => {
          if (bloqueo) return;
          bloqueo = true;
          destino.setView(origen.getCenter(), origen.getZoom(), {
            animate: false,
          });
          bloqueo = false;
        };
        origen.on("move", sincronizar);
        origen.on("zoomend", sincronizar);
      };

      seguir(a, b);
      seguir(b, a);

      a.fitBounds(LIMITES_UNION, { padding: [14, 14] });
      b.setView(a.getCenter(), a.getZoom(), { animate: false });

      for (const mapa of [a, b]) {
        L.control.scale({ position: "bottomleft", imperial: false }).addTo(mapa);
        L.control.zoom({ position: "bottomright" }).addTo(mapa);
      }

      mapa2024.current = a;
      mapa2025.current = b;
      aplicarRecorte();

      const observadorLocal = new ResizeObserver(() => {
        a.invalidateSize({ pan: false });
        b.invalidateSize({ pan: false });
        aplicarRecorte();
      });
      observadorLocal.observe(contenedor.current);
      observador = observadorLocal;
    })();

    return () => {
      vigente = false;
      observador?.disconnect();
      mapa2024.current?.remove();
      mapa2025.current?.remove();
      mapa2024.current = null;
      mapa2025.current = null;
    };
  }, [aplicarRecorte]);

  useEffect(() => {
    aplicarRecorte();
  }, [modo, corte, aplicarRecorte]);

  useEffect(() => {
    if (primeraVista.current) {
      primeraVista.current = false;
      return;
    }
    mapa2024.current?.fitBounds(LIMITES_UNION, { padding: [14, 14] });
  }, [encuadrar]);

  const arrastrar = (evento: React.PointerEvent<HTMLButtonElement>) => {
    evento.preventDefault();
    const caja = contenedor.current;
    if (!caja) return;

    const mover = (ev: PointerEvent) => {
      const rect = caja.getBoundingClientRect();
      if (rect.width === 0) return;
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      onCorteRef.current(
        Math.round(Math.min(MAX_CORTE, Math.max(MIN_CORTE, pct)) * 10) / 10,
      );
    };

    const terminar = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", terminar);
      window.removeEventListener("pointercancel", terminar);
    };

    mover(evento.nativeEvent);
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", terminar);
    window.addEventListener("pointercancel", terminar);
  };

  const teclas = (evento: React.KeyboardEvent<HTMLButtonElement>) => {
    const paso = evento.shiftKey ? 10 : 2;
    let siguiente: number | null = null;

    if (evento.key === "ArrowLeft") siguiente = corteRef.current - paso;
    else if (evento.key === "ArrowRight") siguiente = corteRef.current + paso;
    else if (evento.key === "Home") siguiente = MIN_CORTE;
    else if (evento.key === "End") siguiente = MAX_CORTE;

    if (siguiente === null) return;
    evento.preventDefault();
    onCorteRef.current(
      Math.min(MAX_CORTE, Math.max(MIN_CORTE, Math.round(siguiente * 10) / 10)),
    );
  };

  return (
    <div ref={contenedor} className="relative h-full w-full">
      <div
        ref={caja2025}
        className="absolute inset-0 z-0"
        aria-hidden={modo === "2024"}
      >
        <div
          ref={nodo2025}
          className="h-full w-full"
          role="region"
          aria-label="Ortofoto de 2025"
        />
      </div>

      <div
        ref={caja2024}
        className="absolute inset-0 z-10"
        aria-hidden={modo === "2025"}
      >
        <div
          ref={nodo2024}
          className="h-full w-full"
          role="region"
          aria-label="Ortofoto de 2024"
        />
      </div>

      {modo === "comparar" && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 z-[600] w-px bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.35)]"
            style={{ left: `${corte}%` }}
          />
          <button
            type="button"
            role="slider"
            aria-label="Posición de la cortina entre 2024 y 2025"
            aria-orientation="horizontal"
            aria-valuemin={MIN_CORTE}
            aria-valuemax={MAX_CORTE}
            aria-valuenow={corte}
            aria-valuetext={`${Math.round(corte)} por ciento de 2024`}
            onPointerDown={arrastrar}
            onKeyDown={teclas}
            className="absolute top-1/2 z-[601] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-full border border-white/90 bg-white text-slate-700 shadow-lg outline-none transition focus-visible:ring-2 focus-visible:ring-amber-500"
            style={{ left: `${corte}%` }}
          >
            <span aria-hidden className="text-base font-semibold leading-none">
              ↔
            </span>
          </button>
          <span className="pointer-events-none absolute left-3 top-3 z-[600] rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            2024
          </span>
          <span className="pointer-events-none absolute right-3 top-3 z-[600] rounded-full bg-amber-600/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            2025
          </span>
        </>
      )}
    </div>
  );
}
