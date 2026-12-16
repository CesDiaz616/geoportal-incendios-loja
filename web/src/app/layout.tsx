import type { Metadata } from "next";
import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata: Metadata = {
  title: "Incendio forestal en Loja · Ortofotos 2024 y 2025",
  description:
    "Visor comparativo de las ortofotos de 2024 y 2025 de una ladera incendiada al sur de Loja, Ecuador. Resolución de 5 cm por píxel servida por Ellipsis Drive.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full">
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
