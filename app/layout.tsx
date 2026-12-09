import type { Metadata } from "next";
import Link from "next/link";
import { EnllacSync } from "@/sync/EnllacSync";
import { t } from "@/textos/ca";
import "./globals.css";

export const metadata: Metadata = {
  title: t.app,
  description: "Preparar i imprimir entrenaments de bàsquet.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ca">
      <body>
        <header className="barra">
          <div className="barra-dins">
            <Link href="/" className="marca" aria-label={t.app}>
              {/* eslint-disable-next-line @next/next/no-img-element -- icona SVG petita i estàtica */}
              <img src="/icon.svg" alt="" />
              <span className="marca-text">{t.app}</span>
            </Link>
            <nav className="navegacio" aria-label={t.navegacio.etiqueta}>
              <Link href="/">{t.navegacio.entrenaments}</Link>
              <Link href="/#plantilles">
                <span className="nav-llarg">{t.navegacio.plantilles}</span>
                <span className="nav-curt">{t.navegacio.plantillesCurt}</span>
              </Link>
              <EnllacSync />
            </nav>
          </div>
        </header>
        <main className="contingut">{children}</main>
      </body>
    </html>
  );
}
