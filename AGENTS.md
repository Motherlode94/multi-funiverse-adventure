# Règles du dépôt — Multi Game Arena

## Ce dépôt

Un prototype de plateforme de jeux d'action en 3D dans le navigateur (Vite, React, TypeScript, three.js). Deux scènes s'ouvrent ; aucune n'a encore de règles de jeu. Le projet peut aussi être modifié depuis Lovable, qui pousse alors directement dans ce dépôt.

## Avant de proposer un changement

```sh
npm run lint
npm run typecheck
npm run build
npm run test:browser
```

Les quatre doivent passer. `npm run build` ne vérifie pas les types : une méthode qui n'existe pas passe la construction et plante à l'ouverture de la page.

## Interdit ici

- Annoncer un mode comme jouable tant qu'il n'a ni règles ni fin de partie ; le README dit où en est chaque mode (WL-HONEST-001).
- Désactiver une règle de lint ou la vérification de types pour faire passer la CI.
- Ajouter un écouteur global (`window`, `document`) sans le retirer quand on quitte le jeu ; capturer le pointeur ailleurs que sur un clic dans la vue du jeu.
- Modifier à la main les composants générés de `src/components/ui/` au-delà d'une correction : ils viennent de shadcn/ui.
- Ajouter un modèle, un son ou une image sans en avoir les droits (WL-REPO-004) ; charger une ressource de plus depuis un autre site (WL-WEB-004).
- Mettre une clé ou un secret dans le code du navigateur.
- Ajouter un script, une police ou une ressource d'un autre site : `public/_headers` n'autorise que ce site, et le seul script extérieur est celui de l'éditeur Lovable, déjà présent (WL-WEB-004). Une police se range dans `public/fonts/` avec sa licence.

## Autorisations

- Travail sur branche dédiée ; cinq pull requests ouvertes au plus (WL-PR-005).
- Ouvrir une PR, fusionner, modifier `main`, déployer ou toucher à Cloudflare : autorisation explicite du propriétaire (WL-PR-006).

## Règles communes

Ce dépôt suit la bible de production WarLike (dépôt `WarLike-Bible-`). Quand les capacités changent, le README et la version changent dans la même PR (WL-WORK-004).
