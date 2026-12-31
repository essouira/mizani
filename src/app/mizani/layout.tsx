import type { Metadata } from "next";
import "./mizani.css";

export const metadata: Metadata = {
  title: "Mizani | ميزاني — Ton argent marocain, enfin clair",
  description:
    "Copilote financier futuriste 100 % Maroc : multi-banques (Attijariwafa, CIH, BCP), Reste à vivre réel, chasseur de frais bancaires, cash split GAB, Daret et Dotation.",
};

export default function MizaniLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-screen">{children}</div>;
}
