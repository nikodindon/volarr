# Progression de Volarr

## Phase 0 — Fondations (vérifiée localement)

- **Fait :** README lu intégralement ; ordre des phases et critères de sortie relevés. Répertoire initial sans `.git`, dépôt GitHub vide et session `gh` active. Docker client et serveur 29.8.1 (amd64), Compose 5.5.1, Buildx 0.37.1, Node 22.23.3 et npm 10.9.9.
- **Fait :** workspaces npm, lint, format, TypeScript strict, hooks Git, workflow CI, documentation de contribution et ADR.
- **Preuves :** `npm run check` (2 tests réussis) ; `npm audit` (0 vulnérabilité après mise à jour des outils) ; `docker build -f docker/Dockerfile -t volarr:foundation .` puis `docker run --rm volarr:foundation` (2 tests réussis dans l’image).
- **CI :** [exécution 47167173357](https://github.com/nikodindon/volarr/actions/runs/47167173357) réussie sur `01c7404`.
- **Décisions :** hooks installés par `npm ci` sans écraser d’éventuels hooks locaux ; le conteneur de fondation vérifie l’outillage en attendant l’image des services.
- **Suite :** phase 1, image s6, configuration des cinq services, preuves Compose et redémarrage après crash.

## Phase 1 — Image all-in-one (en cours)

- **Fait :** versions et sommes SHA-256 relevées auprès des projets ; options de configuration et sondes vérifiées dans les sources des versions retenues.
- **Preuves amd64 :** `docker compose build`, `docker compose up -d --wait --wait-timeout 180` réussis ; `volarr-smoke` confirme 5 sondes HTTP, sockets loopback, UID/GID 1000, hardlinks et redémarrage des 5 services après SIGKILL : Sonarr 119→449, Radarr 122→497, Prowlarr 124→551, Jellyfin 126→594, slskd 125→760.
- **Corrections vérifiées :** tmpfs `/run` nécessite `exec` pour s6 ; logs lus ligne par ligne pour éviter le buffering d’awk. Un premier démarrage a échoué faute d’espace disque ; 4,7 Go étaient disponibles à la reprise.
- **À faire :** valider le runner arm64 de la CI ; le critère de sortie fonctionnel est prouvé sur amd64.
- **CI à corriger :** premier build arm64 réussi, mais le runner appartient à un UID différent de 1000 : Compose doit recevoir `id -u` / `id -g` en CI aussi. Le refus explicite d’écrire dans `/config` a correctement détecté ce problème.
- **Blocages :** le builder local ne déclare que `linux/amd64` ; le build croisé doit éviter d’exécuter des binaires ARM ou passer sur un runner natif.
- **Décisions :** UID/GID imposés à Compose dès PID 1 ; aucun `chown` sur les volumes hôte. Base Debian issue de Jellyfin pour conserver sa distribution FFmpeg et ses bibliothèques.
