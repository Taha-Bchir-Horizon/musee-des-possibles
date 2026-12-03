import type { Metadata } from "next";
import { MarketingArticle } from "@/components/common/marketing-article";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Cadre d'utilisation du Musée des possibles.",
};

export default function TermsPage() {
  return (
    <MarketingArticle
      title="Conditions d'utilisation"
      description="Cadre indicatif pour la démonstration du Musée des possibles."
    >
      <h2>Projet de démonstration</h2>
      <p>
        Le site présente une expérience muséale créée dans le cadre d'un projet
        étudiant. Il est fourni à des fins d'information et de démonstration,
        sans compte utilisateur ni service commercial.
      </p>

      <h2>Contenus et projections</h2>
      <p>
        Les salles historiques sont des repères éditoriaux qui ne prétendent pas
        à l'exhaustivité. Les salles de 2026 à 2046 sont des projections
        imaginées et ne doivent pas être interprétées comme des faits ou des
        prévisions certaines.
      </p>

      <h2>Disponibilité</h2>
      <p>
        L'équipe s'efforce de maintenir la démonstration accessible, mais ne
        garantit pas sa disponibilité continue ni l'absence d'erreurs. Les
        contenus peuvent évoluer pendant le projet.
      </p>
    </MarketingArticle>
  );
}
