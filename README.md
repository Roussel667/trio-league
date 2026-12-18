# Trio League

Tracker privé League of Legends NA. Les statistiques portent sur les 100 dernières parties Solo/Duo et Flex combinées. Les profils et les parties restent dans le navigateur.

## Démarrer

Avec Node.js 24, lancer `npm run dev` puis ouvrir http://127.0.0.1:5173. Aucune dépendance à installer. Relancer le serveur après une modification. La démo fonctionne sans clé. Les variables serveur facultatives sont RIOT_API_KEY et OPENAI_API_KEY. Ne jamais envoyer de clé dans Git ou dans une conversation.

## Collaborer

Créer une branche par changement avec `git switch -c feature/nom`. Exécuter `npm test` puis `npm run build`. Publier la branche avec `git push -u origin HEAD` et ouvrir une pull request pour relecture.

## Structure

- index.html contient la mise en page et les styles.
- app.js gère les profils, le classement, les imports et les bilans.
- worker.js expose les routes serveur.
- local.ps1 permet un import Windows.
- build.js assemble le Worker dans dist/server/index.js.

Cette copie du code actif ne contient ni historique Git ni configuration privée de ChatGPT Sites. Les changements sur GitHub ne sont pas publiés automatiquement sur le site existant.

## Configuration personnelle

Les trois Riot ID du groupe sont préconfigurés et visibles dans le code public. Les parties importées restent dans le navigateur.

Avec Node.js 24, créer un fichier .env.local à côté de package.json, dans un dossier privé. Ajouter RIOT_API_KEY= suivi de la clé, sans espace, puis redémarrer npm run dev. La clé OpenAI est facultative. Chaque membre utilise ses propres clés. Vérifier avec git check-ignore .env.local avant le premier commit. Ne jamais inclure ce fichier dans un ZIP ou un téléversement manuel.

Le serveur de développement écoute uniquement sur 127.0.0.1. Pour héberger ce projet, protéger les routes /riot et /coach par authentification et limitation des requêtes avant de configurer des clés serveur. Un dépôt public ne nécessite pas de rendre le serveur public.
