import type { Metadata } from "next";
import { MarketingArticle } from "@/components/common/marketing-article";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Conditions d'accès et de visite du Musée des possibles.",
};

export default function TermsPage() {
  return (
    <MarketingArticle
      title="Conditions d'utilisation"
      description="Repères d'usage et nature éditoriale des expositions présentées."
    >
      <h2>Accès libre et gratuit</h2>
      <p>
        Le Musée des possibles est un espace culturel et pédagogique ouvert à
        toutes et tous gratuitement, sans compte requis et sans usage
        commercial.
      </p>

      <h2>Repères historiques et projections</h2>
      <p>
        Les œuvres des salles <strong>2006 — 2025</strong> s'appuient sur des
        avancées scientifiques, numériques et sociales marquantes de notre
        époque. Les expositions situées entre <strong>2026 et 2046</strong>{" "}
        proposent des projections prospectives destinées à nourrir la réflexion
        collective sur l'avenir.
      </p>

      <h2>Contributions des visiteurs</h2>
      <p>
        Les propositions déposées dans l'espace « Contribuer » servent à
        enrichir votre carnet local de visite et invitent chacun à imaginer des
        innovations utiles à la société.
      </p>
    </MarketingArticle>
  );
}
