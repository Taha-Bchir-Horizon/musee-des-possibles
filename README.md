# Musée des possibles — La Nuit de l'Info 2026

Une expérience muséale accessible autour des réussites humaines de 2006 à 2046 : les salles jusqu'en 2025 présentent des repères historiques, tandis que celles de 2026 à 2046 sont des projections imaginées.

## Stack technique

- **Web** : Next.js 16, React 19, TypeScript, Framer Motion
- **API** : Node.js, Express 5, TypeScript
- **Données** : MongoDB Atlas avec Mongoose
- **Monorepo** : pnpm workspaces et Turborepo
- **Contrats et collection initiale** : `packages/types`

Le dossier `packages/database/prisma` conserve uniquement l'historique de l'ancien starter. Prisma n'est plus utilisé par l'application ; les anciennes migrations sont conservées sans modification.

## Démarrage rapide

Prérequis : Node.js 22 et pnpm 9.

```bash
pnpm install
```

1. Copiez `.env.example` vers `.env` à la racine.
2. Remplacez `MONGODB_URI` par l'URI de votre cluster Atlas.
3. Copiez `apps/web/.env.example` vers `apps/web/.env.local`.
4. Depuis la racine, chargez les salles de démonstration puis démarrez le monorepo :

```bash
pnpm --filter api seed
pnpm dev
```

- Web : http://localhost:3001
- API : http://localhost:3000/api/v1
- Santé API : http://localhost:3000/api/v1/health
- Collection : http://localhost:3000/api/v1/exhibits

La visite démarre avec la collection incluse dans l'application. Elle la remplace par les données MongoDB quand l'API est disponible et affiche un message explicite si elle ne l'est pas.

Voir le [guide d'installation](./docs/SETUP.md), le [guide API](./apps/api/README.md) et le [guide web](./apps/web/README.md).

## Structure

```text
apps/
  api/                 Express API, modèle Mongoose et script de seed
  web/                 Next.js et expérience interactive du musée
packages/
  types/               Contrat MuseumExhibit et collection de démonstration
  eslint-config/       Configuration ESLint partagée
  typescript-config/   Configurations TypeScript partagées
  database/prisma/     Historique archivé, non utilisé par l'application
docs/
  SETUP.md             Installation locale et configuration Atlas
```

## Travail d'équipe

- Utilisez une branche par tâche (`feat/...`, `fix/...`, `docs/...`) et ouvrez une pull request vers `main`.
- UI/UX : définissez le parcours, les états d'accessibilité et le comportement des animations avec l'équipe frontend.
- Frontend (2) : réalisez l'expérience Next.js/Framer Motion et consommez le contrat/API partagés.
- Backend (2) : maintenez Express, le modèle Mongoose, les données Atlas et le script de seed.
- Le contrat de données partagé et la collection initiale sont dans `packages/types/src/museum.ts`.
- L'API et le modèle MongoDB sont dans `apps/api/src/`; l'expérience et son animation sont dans `apps/web/features/site/components/`.
- Ne commitez jamais `.env`, `.env.local` ou une URI MongoDB réelle.
- Lancez `pnpm check-types` et `pnpm build` avant une pull request.

Le dépôt distant GitHub n'est pas encore configuré. Ajoutez votre URL distante après avoir créé le dépôt d'équipe.
