import type { Metadata } from "next";
import "./globals.css";
import "./mizani/mizani.css";

export const metadata: Metadata = {
  title: "Mizani | ميزاني — Ton argent marocain, enfin clair",
  description:
    "Copilote financier personnel multi-banques pour le Maroc : Reste à vivre réel, chasseur de frais bancaires, cash split GAB, Daret et Dotation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
