import { FICHA } from "@/lib/sitio";

const DATOS: { etiqueta: string; valor: string }[] = [
  { etiqueta: "Lugar", valor: FICHA.lugar },
  { etiqueta: "Ciudad", valor: FICHA.ciudad },
  { etiqueta: "Centro", valor: FICHA.centro },
  { etiqueta: "Superficie de la escena", valor: FICHA.superficie },
  { etiqueta: "Resolución", valor: FICHA.resolucion },
  { etiqueta: "Relieve", valor: FICHA.relieve },
  { etiqueta: "Fuente", valor: FICHA.fuente },
  { etiqueta: "Proyección", valor: FICHA.proyeccion },
];

export default function Ficha() {
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Qué estás viendo</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Dos ortofotos de dron de la misma ladera: la de <strong>2024</strong>{" "}
          muestra la superficie afectada por el incendio y la de{" "}
          <strong>2025</strong> el avance de la vegetación un año después.
        </p>
        <ol className="mt-3 space-y-1.5 text-sm text-slate-600">
          <li className="flex gap-2">
            <span aria-hidden className="text-amber-600">1.</span>
            Arrastra la cortina para comparar la misma calle, sendero o quebrada
            en los dos años.
          </li>
          <li className="flex gap-2">
            <span aria-hidden className="text-amber-600">2.</span>
            Cambia a 2024 o 2025 para ver una sola capa a pantalla completa.
          </li>
          <li className="flex gap-2">
            <span aria-hidden className="text-amber-600">3.</span>
            Acerca el mapa: el vuelo tiene detalle de unos 5 cm por píxel.
          </li>
        </ol>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Ficha del sitio</h2>
        <dl className="mt-3 divide-y divide-slate-100">
          {DATOS.map((dato) => (
            <div key={dato.etiqueta} className="flex gap-3 py-2 first:pt-0 last:pb-0">
              <dt className="w-[42%] shrink-0 text-xs font-medium uppercase tracking-wide text-slate-400">
                {dato.etiqueta}
              </dt>
              <dd className="text-sm leading-snug text-slate-700">{dato.valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
        <h2 className="text-sm font-semibold text-amber-900">Cómo interpretarlo</h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-900/80">
          Los colores provienen de la fotografía, no de un índice de severidad.
          El servicio no incluye fecha exacta del vuelo, atributos por parcela
          ni un polígono oficial del área quemada: la superficie de la escena es
          la del vuelo completo, no la del incendio.
        </p>
      </section>
    </div>
  );
}
