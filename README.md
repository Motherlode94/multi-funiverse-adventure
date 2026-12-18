# Multi Game Arena

Un prototype de plateforme de jeux d'action en 3D dans le navigateur : un menu et deux scènes jouables. Version 0.1.0.

Construit avec Vite, React, TypeScript, three.js, Tailwind et shadcn/ui. Le projet a été créé avec Lovable ([page du projet](https://lovable.dev/projects/883484a4-430b-4e34-9f9a-def508e5c245)) et peut y être modifié comme en local.

## Lancer

```sh
npm install
npm run dev        # serveur de développement
npm run build      # site à publier, dans dist/
```

## Vérifier une modification

```sh
npm run lint
npm run typecheck      # vérifie les types : la construction seule ne les vérifie pas
npm run build
npm run test:browser   # ouvre le site construit dans un navigateur (demande Playwright)
```

L'essai navigateur ouvre le menu, lance chaque jeu disponible, revient au menu et ouvre une adresse de jeu directement. Il prouve que les scènes démarrent sans erreur, pas qu'un jeu se joue ou se gagne.

## État des modes

| Mode | État |
| --- | --- |
| Mode Survie | Une scène 3D avec un personnage contrôlable. Le score est un compteur d'exemple, sans règle de jeu. |
| Battle Royale | Une scène 3D avec un personnage contrôlable. **Il n'y a pas encore d'adversaires** : « Joueurs restants » reste à 100. |
| Team Deathmatch, Course | Annoncés « Bientôt disponible » dans le menu ; rien n'existe encore. |

## Limites connues

- Aucun test des règles de jeu : il n'y a pas encore de règles.
- La page charge un script de Lovable (`cdn.gpteng.co/gptengineer.js`, utile à l'édition dans Lovable) et une police depuis Google Fonts. Il n'y a donc pas de politique de sécurité (CSP) stricte pour l'instant.
- Le déplacement écrit chaque touche dans la console du navigateur.

## Sécurité — version 0.1.1

- `public/_headers` ajoute une politique de sécurité : seul le code du site s'exécute, sans script en ligne. Une exception est conservée et nommée : le script de l'éditeur Lovable (`cdn.gpteng.co`), que `index.html` charge depuis l'origine du projet. Le retirer est une décision du propriétaire.
- La police Rajdhani n'est plus chargée depuis Google Fonts : elle est dans `public/fonts/` (licence SIL OFL, paquet npm `@fontsource/rajdhani` 5.3.1).
- `npm run test:browser` sert désormais le site sous cette politique et échoue si elle bloque quelque chose.
