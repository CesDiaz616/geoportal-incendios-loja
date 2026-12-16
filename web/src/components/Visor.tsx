"use client";

import { useState } from "react";
import Ficha from "@/components/Ficha";
import Mapa from "@/components/Mapa";
import { ANIOS, type Modo } from "@/lib/sitio";

const OPCIONES: { id: Modo; etiqueta: string }[] = [
  { id: "comparar", etiqueta: "Comparar" },
  ...ANIOS.map((anio) => ({ id: anio as Modo, etiqueta: anio })),
];

export default function Visor() {
  const [modo, setModo] = useState<Modo>("comparar");
  const [corte, setCorte] = useState(50);
  const [encuadrar, setEncuadrar] = useState(0);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-100 lg:h-dvh lg:overflow-hidden">
      <header className="shrink-0 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1700px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
          <div className="mr-auto min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
              Incendio forestal · Loja, Ecuador
            </p>
            <h1 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
              Ortofotos 2024 y 2025
            </h1>
          </div>

          <div
            role="group"
            aria-label="Vista del mapa"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
          >
            {OPCIONES.map((opcion) => {
              const activa = modo === opcion.id;
              return (
                <button
                  key={opcion.id}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => setModo(opcion.id)}
                  className={`rounded-[7px] px-3 py-1.5 text-sm font-medium transition ${
                    activa
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {opcion.etiqueta}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setEncuadrar((n) => n + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
          >
            Ver todo
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1700px] min-h-0 flex-1 flex-col gap-4 p-4 sm:px-6 lg:flex-row">
        <section className="relative h-[58vh] min-h-[380px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:h-auto lg:min-h-0 lg:flex-1">
          <Mapa
            modo={modo}
            corte={corte}
            onCorte={setCorte}
            encuadrar={encuadrar}
          />
        </section>

        <aside className="w-full shrink-0 lg:w-[350px] lg:overflow-y-auto">
          <Ficha />
        </aside>
      </main>

      <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-2.5 text-[11px] leading-relaxed text-slate-500 sm:px-6">
        Ortofotos servidas por Ellipsis Drive · Fondo de mapa: Esri, Maxar,
        Earthstar Geographics · Sin perímetro oficial ni datos de severidad.
      </footer>
    </div>
  );
}
