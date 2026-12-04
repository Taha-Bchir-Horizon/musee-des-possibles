import type { Metadata } from "next";
import { Museum3D } from "@/features/museum3d";

export const metadata: Metadata = {
  title: { absolute: "Musée des Possibles — Les réussites de l'Humanité (2006–2046)" },
  description:
    "Une visite immersive en 3D des inventions, découvertes et futurs souhaitables qui façonnent notre monde, de 2006 à 2046.",
  openGraph: {
    title: "Musée des Possibles — Les réussites de l'Humanité (2006–2046)",
    description:
      "Une visite immersive en 3D des inventions, découvertes et futurs souhaitables qui façonnent notre monde, de 2006 à 2046.",
  },
  twitter: {
    title: "Musée des Possibles — Les réussites de l'Humanité (2006–2046)",
    description:
      "Une visite immersive en 3D des inventions, découvertes et futurs souhaitables qui façonnent notre monde, de 2006 à 2046.",
  },
};

export default function HomePage() {
  return <Museum3D />;
}
