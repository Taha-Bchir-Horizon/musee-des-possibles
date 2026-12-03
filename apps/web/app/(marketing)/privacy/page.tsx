import type { Metadata } from "next";
import { MarketingArticle } from "@/components/common/marketing-article";

export const metadata: Metadata = {
  title: "Confidentialité",
  description:
    "Informations sur les données utilisées par le Musée des possibles.",
};

export default function PrivacyPage() {
  return (
    <MarketingArticle
      title="Confidentialité"
      description="Informations de transparence pour cette version de démonstration."
    >
      <h2>Ce que fait le site</h2>
      <p>
        Le musée ne propose actuellement ni compte utilisateur, ni formulaire de
        contact, ni publication de contenu par les visiteurs. Il charge une
        collection de salles depuis son API et peut afficher une copie locale de
        démonstration si l'API est indisponible.
      </p>

      <h2>Services techniques</h2>
      <p>
        L'hébergement du site et de l'API peut traiter des données techniques
        nécessaires à la sécurité et au fonctionnement, comme les journaux de
        requêtes. Les salles éditoriales sont stockées dans MongoDB Atlas. Les
        visiteurs ne doivent pas transmettre de données personnelles à
        l'application.
      </p>

      <h2>Projet étudiant</h2>
      <p>
        Cette page décrit le prototype actuel et ne constitue pas une notice
        juridique exhaustive. Avant toute mise en production publique, l'équipe
        devra identifier le responsable de traitement, les prestataires, les
        durées de conservation et les modalités d'exercice des droits.
      </p>
    </MarketingArticle>
  );
}
