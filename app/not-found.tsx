import Link from "next/link";
import { t } from "@/textos/ca";

export default function NoTrobat() {
  return (
    <div style={{ padding: "48px 0", textAlign: "center" }}>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>{t.noTrobat.titol}</h1>
      <p className="text-suau" style={{ marginBottom: 20 }}>
        {t.noTrobat.text}
      </p>
      <Link href="/" className="boto boto-principal">
        {t.noTrobat.tornar}
      </Link>
    </div>
  );
}
