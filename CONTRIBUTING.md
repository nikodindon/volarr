# Contribuer à Volarr

Prérequis : Node.js 22.23.3, npm et Docker avec Compose et Buildx. Exécuter `npm ci`, puis `npm run check` pour lancer lint, format, vérification des types et tests. `npm ci` installe les hooks dans un clone standard sans remplacer les hooks existants.

Utiliser un Conventional Commit par intention (par exemple `fix(docker): attend la disponibilité de Sonarr`). Suivre les jalons du README dans l'ordre et noter dans `PROGRESS.md` les commandes exécutées et les points non vérifiés.

Pour mettre à jour une dépendance, vérifier sa version publiée, modifier sa version exacte, régénérer le verrou npm, puis relancer les contrôles. Pour un binaire ou une image Docker, vérifier également les architectures prises en charge et refaire les essais dans Compose.
