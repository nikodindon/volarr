# 0001 — Supervision et services sans privilèges

## Contexte et décision

Un seul conteneur simplifie l’installation et la configuration croisée des applications au prix d’une image plus volumineuse et d’un cycle de mise à jour commun. s6-overlay supervise chaque processus et assure son redémarrage indépendant. Les sondes vérifient les applications, pas seulement la présence des processus.

PID 1, les services et leurs loggers utilisent tous l’UID/GID fournis à Compose par `PUID`/`PGID`. `/run` est un tmpfs privé, exécutable et appartenant à cet utilisateur : s6 y prépare ses exécutables. Aucun changement de propriétaire récursif des médias n’est effectué. Les dossiers montés doivent être créés par l’utilisateur avant le démarrage.

La distribution Debian de l’image officielle Jellyfin fournit le serveur, son interface et FFmpeg. Une copie multi-stage vers `scratch` conserve ces bibliothèques tout en supprimant l’héritage des ports, volumes et paramètres Docker de Jellyfin. Les archives Servarr/slskd et s6 sont épinglées et contrôlées par SHA-256. Les définitions s6 sont générées au build par `docker/scripts/services`.

## Vérification

`docker compose exec -T volarr /usr/local/bin/volarr-smoke` vérifie UID/GID, sondes HTTP, sockets loopback et hardlinks, puis tue chaque application et attend son retour sous un nouveau PID. La CI l’exécute sur des runners natifs amd64 et arm64.
