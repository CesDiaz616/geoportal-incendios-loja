import { NextResponse } from "next/server";
import { CAPAS, SERVICIO_ID, type Anio } from "@/lib/sitio";

const CABECERAS_CACHE = {
  "Cache-Control":
    "public, max-age=31536000, s-maxage=31536000, stale-while-revalidate=86400",
};

export async function GET(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{ anio: string; z: string; x: string; y: string }>;
  },
) {
  const { anio, z, x, y } = await params;

  if (anio !== "2024" && anio !== "2025") {
    return new NextResponse("Capa desconocida", { status: 404 });
  }

  const zi = Number(z);
  const xi = Number(x);
  const yi = Number(y);

  if (![zi, xi, yi].every((n) => Number.isInteger(n)) || zi < 0 || zi > 22) {
    return new NextResponse("Tesela inválida", { status: 404 });
  }

  const max = 2 ** zi;
  if (xi < 0 || yi < 0 || xi >= max || yi >= max) {
    return new NextResponse("Tesela fuera de rango", { status: 404 });
  }

  const token = process.env.WMS_TOKEN;
  const base = `https://api.ellipsis-drive.com/v3/ogc/wmts/${SERVICIO_ID}${
    token ? `/${encodeURIComponent(token)}` : ""
  }`;

  const destino = new URL(base);
  destino.searchParams.set("version", "1.0.0");
  destino.searchParams.set("request", "GetTile");
  destino.searchParams.set("layer", CAPAS[anio as Anio].id);
  destino.searchParams.set("style", "default");
  destino.searchParams.set("tilematrixset", "EPSG:3857");
  destino.searchParams.set("tilematrix", String(zi));
  destino.searchParams.set("tilerow", String(yi));
  destino.searchParams.set("tilecol", String(xi));
  destino.searchParams.set("format", "image/png");

  try {
    const respuesta = await fetch(destino, {
      cache: "force-cache",
      signal: AbortSignal.timeout(12_000),
    });

    if (!respuesta.ok) {
      return new NextResponse("No se pudo obtener la tesela", { status: 502 });
    }

    const cuerpo = await respuesta.arrayBuffer();
    return new NextResponse(cuerpo, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        ...CABECERAS_CACHE,
      },
    });
  } catch {
    return new NextResponse("Servicio de ortofotos no disponible", {
      status: 504,
    });
  }
}
