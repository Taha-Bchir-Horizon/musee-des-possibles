# Installation et développement

## Prérequis

- Node.js 22.x
- pnpm 9.x
- Un cluster MongoDB Atlas, ou une instance MongoDB accessible depuis l'API

## Installer les dépendances

Depuis la racine du dépôt :

```bash
pnpm install
```

## Configurer MongoDB Atlas

1. Créez un cluster et un utilisateur de base de données avec les droits de lecture/écriture nécessaires.
2. Dans **Network Access**, autorisez l'adresse IP de développement de chaque membre.
3. Récupérez l'URI de connexion MongoDB pour votre cluster.
4. Copiez `.env.example` en `.env` à la racine et renseignez `MONGODB_URI`.
5. Gardez les identifiants réels uniquement dans le fichier local ignoré par Git.

Exemple PowerShell :

```powershell
Copy-Item .env.example .env
Copy-Item apps/web/.env.example apps/web/.env.local
```

Le fichier web ne contient que l'URL publique de l'API. En production, configurez `NEXT_PUBLIC_API_URL` dans l'environnement de build Next.js.

## Charger les salles initiales

```bash
pnpm --filter api seed
```

Le seed fait un upsert des salles par identifiant : il peut être relancé sans créer de doublons. Il nécessite un accès valide à MongoDB.

## Démarrer

```bash
pnpm dev
```

Services :

- Web : http://localhost:3001
- API : http://localhost:3000/api/v1
- Santé : http://localhost:3000/api/v1/health
- Salles : http://localhost:3000/api/v1/exhibits

L'API attend une connexion MongoDB avant d'ouvrir son port. Si Atlas est indisponible, elle affiche l'erreur de connexion et quitte plutôt que de fonctionner avec un état de succès trompeur.

## Vérifications

```bash
pnpm check-types
pnpm build
```

## Collaboration

1. Créez une branche dédiée à la tâche et synchronisez-vous sur `packages/types/src/museum.ts` pour les changements de contrat.
2. Le frontend consomme `GET /exhibits`; le backend maintient le schéma et les routes dans `apps/api/src`.
3. Ouvrez une pull request vers `main`, indiquez les tests exécutés et demandez une revue à un coéquipier.
4. Ne stockez aucun secret dans le dépôt. Utilisez les paramètres de secrets du fournisseur de déploiement pour les environnements partagés.

## Dépannage

- **API qui ne démarre pas** : vérifiez `MONGODB_URI`, l'utilisateur Atlas et l'autorisation IP dans Network Access.
- **Collection vide** : lancez `pnpm --filter api seed`, puis consultez `/api/v1/exhibits`.
- **Web affiche la collection locale** : vérifiez `apps/web/.env.local`, `NEXT_PUBLIC_API_URL` et `ALLOWED_ORIGINS`, puis redémarrez les serveurs.
- **Erreur de build du contrat partagé** : lancez `pnpm --filter @repo/types build`, puis relancez le contrôle concerné.
