# Progression de Volarr

## Phase 0 — Fondations (vérifiée localement)

- **Fait :** README lu intégralement ; ordre des phases et critères de sortie relevés. Répertoire initial sans `.git`, dépôt GitHub vide et session `gh` active. Docker client et serveur 29.8.1 (amd64), Compose 5.5.1, Buildx 0.37.1, Node 22.23.3 et npm 10.9.9.
- **Fait :** workspaces npm, lint, format, TypeScript strict, hooks Git, workflow CI, documentation de contribution et ADR.
- **Preuves :** `npm run check` (2 tests réussis) ; `npm audit` (0 vulnérabilité après mise à jour des outils) ; `docker build -f docker/Dockerfile -t volarr:foundation .` puis `docker run --rm volarr:foundation` (2 tests réussis dans l’image).
- **À vérifier :** résultat du workflow sur GitHub après le push.
- **Décisions :** hooks installés par `npm ci` sans écraser d’éventuels hooks locaux ; le conteneur de fondation vérifie l’outillage en attendant l’image des services.
- **Suite :** phase 1, image s6, configuration des cinq services, preuves Compose et redémarrage après crash.
