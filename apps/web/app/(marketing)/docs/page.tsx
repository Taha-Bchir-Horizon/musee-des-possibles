import type { Metadata } from "next";
import Link from "next/link";
import { MarketingArticle } from "@/components/common/marketing-article";

export const metadata: Metadata = {
  title: "Guide du visiteur",
  description:
    "Découvrir les quatre époques et les aides d'accessibilité du Musée des possibles.",
};

export default function DocsPage() {
  return (
    <MarketingArticle
      title="Guide du visiteur"
      description="Tout ce qu'il faut savoir pour profiter pleinement de la visite, en trois dimensions comme en lecture simplifiée."
    >
      <h2>Les quatre salles (2006 — 2046)</h2>
      <ul>
        <li>
          <strong>Salle I · 2006 — 2016</strong> — De l'arrivée des écrans
          tactiles à la généralisation du smartphone dans le monde entier.
        </li>
        <li>
          <strong>Salle II · 2016 — 2026</strong> — Science ouverte, vaccins à
          ARN messager, télescope James-Webb et intelligence artificielle
          accessible à tous.
        </li>
        <li>
          <strong>Salle III · 2026 — 2036</strong> — Énergie solaire, batteries
          sans métaux rares, villes-éponges rafraîchies et industrie sobre.
        </li>
        <li>
          <strong>Salle IV · 2036 — 2046</strong> — Robotique douce pour la
          biodiversité, médecine ciblée et coopération scientifique lunaire.
        </li>
      </ul>

      <h2>Comment explorer</h2>
      <p>
        Faites glisser l'écran (ou utilisez les flèches) pour tourner le regard
        et avancez vers les portes pour passer d'une décennie à l'autre. Vous
        pouvez aussi utiliser la barre des époques en bas de l'écran ou le plan
        en haut à droite.
      </p>
      <p>
        Chaque sculpture est surmontée d'un repère lumineux : cliquez ou touchez
        une œuvre pour ouvrir son récit complet et écouter son audioguide.
      </p>

      <h2>Accessibilité & confort de lecture</h2>
      <p>
        Ouvrez le panneau <strong>Accessibilité</strong> à tout moment pour
        adapter la visite à vos besoins :
      </p>
      <ul>
        <li>Trois langues complètes : Français, English et العربية (RTL).</li>
        <li>
          <strong>Audioguide naturel & sous-titres en direct</strong> pour
          écouter chaque salle tout en lisant à l'écran.
        </li>
        <li>
          <strong>Langage simplifié</strong> avec explication des mots-clés sans
          jargon spécialisé.
        </li>
        <li>
          <strong>Contraste élevé, agrandissement du texte et espacement de
          lecture</strong>, ainsi qu'un mode 2D léger adapté aux connexions
          lentes.
        </li>
      </ul>

      <hr />
      <p>
        Prêt pour la visite ? <Link href="/">Entrer dans le musée</Link> ou
        consulter nos <Link href="/terms">conditions d'utilisation</Link>.
      </p>
    </MarketingArticle>
  );
}
