import type { Metadata } from "next";
import { MuseumExperience } from "@/features/site/components/MuseumExperience";

export const metadata: Metadata = {
  title: { absolute: "Musée des réussites de l'humanité" },
  description:
    "Une visite immersive des inventions, des découvertes et des idées qui ont façonné notre avenir, de 2006 à 2046.",
  openGraph: {
    title: "Musée des réussites de l'humanité",
    description:
      "Une visite immersive des inventions, des découvertes et des idées qui ont façonné notre avenir, de 2006 à 2046.",
  },
  twitter: {
    title: "Musée des réussites de l'humanité",
    description:
      "Une visite immersive des inventions, des découvertes et des idées qui ont façonné notre avenir, de 2006 à 2046.",
  },
};

export default function HomePage() {
  return <MuseumExperience />;
}
