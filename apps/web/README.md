# Application web

Expérience muséale immersive construite avec Next.js 16, React 19, TypeScript et Framer Motion.

## Démarrage

Depuis la racine :

```bash
pnpm install
Copy-Item apps/web/.env.example apps/web/.env.local
pnpm --filter api seed
pnpm dev
```

L'application est disponible sur http://localhost:3001. `NEXT_PUBLIC_API_URL` doit pointer vers la base versionnée de l'API, par défaut `http://localhost:3000/api/v1`.

## Fonctionnalités

- Parcours chronologique de huit salles de 2006 à 2046.
- Navigation au clavier, à la molette, au toucher et par boutons.
- Dialogues accessibles pour les détails, la collection et la présentation.
- Animations Framer Motion avec respect de la préférence de réduction des mouvements.
- Chargement des salles depuis l'API, avec collection embarquée et message visible en cas d'indisponibilité.

## Organisation

- `app/` : routes et métadonnées Next.js.
- `features/site/components/MuseumExperience.tsx` : interactions et animation.
- `features/site/components/MuseumExperience.module.css` : présentation responsive et styles d'accessibilité.
- `packages/types/src/museum.ts` : type partagé, validation de réponse et données de démonstration.
- `components/ui/` : composants réutilisables.

Les salles historiques et les projections sont distinguées dans les données ; ne présentez pas une projection future comme un fait établi.

## Scripts

```bash
pnpm --filter web dev
pnpm --filter web check-types
pnpm --filter web build
pnpm --filter web start
```
