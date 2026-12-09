import type { Metadata } from "next";
import Link from "next/link";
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
          <Link href="/" className="marca">
            {t.app}
          </Link>
        </header>
        <main className="contingut">{children}</main>
      </body>
    </html>
  );
}
