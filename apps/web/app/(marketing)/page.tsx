import type { Metadata } from "next";
import { Museum3D } from "@/features/museum3d";

export const metadata: Metadata = {
  title: { absolute: "Musée des réussites de l'Humanité — Nuit de l'Info 2026" },
  description:
    "Une visite immersive en 3D des inventions, découvertes et projections qui façonnent notre avenir, de 2006 à 2046.",
  openGraph: {
    title: "Musée des réussites de l'Humanité — Nuit de l'Info 2026",
    description:
      "Une visite immersive en 3D des inventions, découvertes et projections qui façonnent notre avenir, de 2006 à 2046.",
  },
  twitter: {
    title: "Musée des réussites de l'Humanité — Nuit de l'Info 2026",
    description:
      "Une visite immersive en 3D des inventions, découvertes et projections qui façonnent notre avenir, de 2006 à 2046.",
  },
};

export default function HomePage() {
  return <Museum3D />;
}
