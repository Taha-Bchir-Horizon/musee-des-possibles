import type { Metadata } from "next";
import Link from "next/link";
import { MarketingArticle } from "@/components/common/marketing-article";

export const metadata: Metadata = {
  title: "Guide du projet",
  description: "Architecture et guide de contribution du Musée des possibles.",
};

export default function DocsPage() {
  return (
    <MarketingArticle
      title="Guide du projet"
      description="Les repères techniques pour travailler ensemble sur le musée."
    >
      <h2>Architecture</h2>
      <ul>
        <li>
          <code>apps/web</code> — interface Next.js, animations Framer Motion et
          parcours du musée.
        </li>
        <li>
          <code>apps/api</code> — API Express avec Mongoose et MongoDB Atlas.
        </li>
        <li>
          <code>packages/types</code> — contrat partagé et collection de
          démonstration.
        </li>
      </ul>

      <h2>Développement local</h2>
      <p>
        Configurez <code>MONGODB_URI</code> dans le fichier <code>.env</code> à
        la racine et <code>NEXT_PUBLIC_API_URL</code> dans{" "}
        <code>apps/web/.env.local</code>. Les exemples sont fournis dans les
        fichiers <code>.env.example</code> correspondants.
      </p>
      <pre>
        <code>{`pnpm install\npnpm --filter api seed\npnpm dev`}</code>
      </pre>
      <p>
        La collection initiale est chargée par le seed. L'interface affiche
        aussi la collection embarquée avec un message visible si l'API n'est pas
        joignable.
      </p>

      <h2>Contrat des salles</h2>
      <p>
        Le contrat <code>MuseumExhibit</code> est défini dans{" "}
        <code>packages/types/src/museum.ts</code>. Coordonnez les changements de
        champs entre frontend et backend avant de modifier ce contrat.
      </p>
      <p>
        Les salles à partir de 2026 sont des projections créatives, clairement
        identifiées dans l'interface et les données.
      </p>

      <h2>Contribuer</h2>
      <p>
        Travaillez sur une branche dédiée, lancez <code>pnpm check-types</code>{" "}
        et <code>pnpm build</code>, puis ouvrez une pull request vers{" "}
        <code>main</code>. Ne commitez aucun secret ou URI de base de données.
      </p>

      <hr />
      <p>
        Retour à la <Link href="/">visite du musée</Link> ou consultez le{" "}
        <Link href="/terms">cadre d'utilisation</Link>.
      </p>
    </MarketingArticle>
  );
}
