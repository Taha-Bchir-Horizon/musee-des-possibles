# API du musée

API REST Node.js/Express avec MongoDB Atlas et Mongoose. L'API expose des lectures publiques de la collection ; les écritures sont réservées au seed et ne sont pas exposées comme routes publiques.

## Développement

Depuis la racine, configurez `.env` avec `MONGODB_URI`, puis :

```bash
pnpm --filter api seed
pnpm --filter api dev
```

L'API écoute sur `http://localhost:3000` par défaut. `pnpm dev` à la racine démarre l'API et Next.js ensemble.

## Routes

| Méthode | Route                  | Description                              |
| ------- | ---------------------- | ---------------------------------------- |
| `GET`   | `/api/v1/health`       | État de l'API et de la connexion MongoDB |
| `GET`   | `/api/v1/exhibits`     | Collection triée par `sortOrder`         |
| `GET`   | `/api/v1/exhibits/:id` | Une salle par identifiant                |

Les réponses de collection suivent `{ "data": [...] }`. Les erreurs utilisent `{ "error": { "code": "...", "message": "..." } }`.

## Modèle de salle

Le contrat partagé se trouve dans `packages/types/src/museum.ts`. Il contient l'identifiant, la période, le titre, le sous-titre, le texte, le type historique/projection, la clé d'icône, la couleur et l'ordre.

Le modèle Mongoose correspondant se trouve dans `src/models/exhibit.ts`. La collection de démonstration est insérée avec `pnpm --filter api seed`; le seed utilise un upsert par `id`.

## Configuration

| Variable          | Obligatoire | Valeur locale           |
| ----------------- | ----------- | ----------------------- |
| `MONGODB_URI`     | Oui         | URI du cluster MongoDB  |
| `PORT`            | Non         | `3000`                  |
| `NODE_ENV`        | Non         | `development`           |
| `ALLOWED_ORIGINS` | Non         | `http://localhost:3001` |

La configuration est validée au démarrage. Ne commitez pas d'identifiants ou d'URI réels.

## Scripts

```bash
pnpm --filter api dev
pnpm --filter api seed
pnpm --filter api check-types
pnpm --filter api build
pnpm --filter api start
```

Express centralise les erreurs inattendues et ne renvoie pas leur contenu au client. Les variables d'environnement et la connexion MongoDB sont configurées hors des modules de routes.
