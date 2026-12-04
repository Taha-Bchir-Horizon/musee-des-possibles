import type { Metadata } from "next";
import { MarketingArticle } from "@/components/common/marketing-article";

export const metadata: Metadata = {
  title: "Confidentialité",
  description:
    "Politique de confidentialité et respect des données des visiteurs du Musée des possibles.",
};

export default function PrivacyPage() {
  return (
    <MarketingArticle
      title="Confidentialité"
      description="Un espace culturel pensé pour préserver votre tranquillité et vos données personnelles."
    >
      <h2>Aucune inscription requise</h2>
      <p>
        La visite du Musée des possibles est entièrement libre et anonyme. Vous
        n'avez pas besoin de créer de compte pour explorer les quatre salles,
        écouter l'audioguide ou parcourir les œuvres.
      </p>

      <h2>Préférences enregistrées localement</h2>
      <p>
        Vos réglages d'accessibilité (langue choisie, taille de texte, contraste
        élevé, sous-titres ou mode 2D) ainsi que les idées déposées dans le
        carnet de contribution restent enregistrés uniquement sur votre appareil
        afin d'améliorer votre confort lors de votre prochaine visite.
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez effacer vos préférences à tout moment directement depuis le
        panneau <strong>Accessibilité</strong> grâce au bouton de
        réinitialisation, ou via les paramètres de votre navigateur.
      </p>
    </MarketingArticle>
  );
}
