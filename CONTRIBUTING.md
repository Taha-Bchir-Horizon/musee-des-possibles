# Contribuer

## Flux de travail

1. Mettez `main` à jour et créez une branche descriptive (`feat/...`, `fix/...` ou `docs/...`).
2. Gardez les changements concentrés et coordonnez les modifications du contrat `MuseumExhibit` dans `packages/types/src/museum.ts`.
3. Avant d'ouvrir une pull request, lancez `pnpm check-types` et `pnpm build`.
4. Décrivez le comportement changé, les vérifications faites et les éventuelles variables d'environnement nécessaires.
5. Demandez une revue à un membre de l'équipe avant la fusion.

## Règles de données et de sécurité

- N'ajoutez jamais de secrets, de clés privées ou d'URI MongoDB réelles au dépôt.
- Le seed est destiné aux salles de démonstration et peut être relancé.
- Les projections de 2026 à 2046 doivent rester explicitement identifiées comme imaginées.
- Ne modifiez pas les migrations conservées dans `packages/database/prisma/migrations/`.
