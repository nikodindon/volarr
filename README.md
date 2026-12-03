<div align="center">

# 🌊 Volarr

**Tout ton média, un seul container, une seule interface.**

Sonarr · Radarr · Prowlarr · Jellyfin · Soulseek (slskd) — unifiés derrière un tableau de bord moderne.

![Status](https://img.shields.io/badge/status-en%20développement-orange)
![Docker](https://img.shields.io/badge/docker-ready-2496ED?logo=docker&logoColor=white)
![Platform](https://img.shields.io/badge/linux-amd64%20%7C%20arm64-informational?logo=linux&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

---

## ✨ Pourquoi Volarr ?

Aujourd'hui, une stack média self-hosted, c'est 5 containers, 5 ports, 5 interfaces, 5 configurations à synchroniser à la main (clés API, indexeurs, dossiers, droits…).

**Volarr** vise à tout rassembler :

- 📦 **Un seul container** à lancer (`docker compose up -d` et c'est parti)
- 🎨 **Une seule interface** belle, rapide et cohérente (thème sombre, responsive, mobile-friendly)
- 🔗 **Auto-configuration** : Prowlarr ↔ Sonarr/Radarr ↔ Jellyfin ↔ slskd se branchent entre eux au premier démarrage
- 🔍 **Recherche unifiée** : films, séries, musique, en une seule barre
- 💾 **Une seule config** : un volume `/config`, un volume `/data`, un seul `.env`

> ⚠️ Volarr est un **orchestrateur / interface**. Il n'héberge, ne fournit ni ne distribue aucun contenu. Chacun est responsable de l'usage qu'il en fait et du respect des lois de son pays.

---

## 🧩 Services embarqués

| Service | Rôle | Port interne | Chemin dans Volarr |
|---|---|---|---|
| **Sonarr** | Gestion et téléchargement des séries | `8989` | `/apps/sonarr` |
| **Radarr** | Gestion et téléchargement des films | `7878` | `/apps/radarr` |
| **Prowlarr** | Gestionnaire d'indexeurs centralisé | `9696` | `/apps/prowlarr` |
| **Jellyfin** | Serveur multimédia / lecture | `8096` | `/apps/jellyfin` |
| **slskd** | Client Soulseek (daemon + API) | `5030` | `/apps/soulseek` |
| **Volarr UI + API** | Interface unifiée et orchestrateur | `7000` (seul port exposé) | `/` |

> 💡 **Note technique** : « Soulseek » est embarqué via [**slskd**](https://github.com/slskd/slskd), le client Soulseek headless avec API REST, seule option viable dans un container.
>
> 💡 **Optionnel (Phase 8)** : un client de téléchargement (qBittorrent / SABnzbd) est indispensable pour que Sonarr/Radarr fonctionnent. Volarr devra soit en embarquer un, soit se connecter à un client existant.

---

## 🏗️ Architecture

```
                         ┌────────────────────────────────────────────┐
   Navigateur  ───────►  │              Container  volarr             │
   :7000                 │                                            │
                         │   ┌──────────────────────────────────┐     │
                         │   │  Reverse proxy (Caddy)           │     │
                         │   └───────┬──────────────────────────┘     │
                         │           │                                │
                         │   ┌───────▼────────┐  ┌────────────────┐   │
                         │   │ Volarr UI      │  │ Volarr API     │   │
                         │   │ (React + Vite) │◄─┤ (Node / TS)    │   │
                         │   └────────────────┘  └───────┬────────┘   │
                         │                               │ REST       │
                         │   ┌────────┬────────┬─────────▼┬────────┐  │
                         │   │ Sonarr │ Radarr │ Prowlarr │Jellyfin│  │
                         │   └────────┴────────┴──────────┴────────┘  │
                         │   ┌────────┐     Supervisé par s6-overlay  │
                         │   │ slskd  │                               │
                         │   └────────┘                               │
                         └───────────┬───────────────┬────────────────┘
                                     │               │
                              /config (volume)   /data (volume)
```

**Choix techniques**

| Couche | Choix | Pourquoi |
|---|---|---|
| Supervision des process | **s6-overlay** | Standard des images LinuxServer, gère démarrage ordonné, redémarrage, logs |
| Image de base | **Debian slim / Ubuntu** | Compatibilité .NET (Sonarr, Radarr, Prowlarr, Jellyfin) |
| Reverse proxy | **Caddy** | Config simple, WebSocket OK, réécriture des headers pour l'embarquement |
| Backend | **Node.js + TypeScript (Fastify)** | Client API typés pour chaque service, SSE/WebSocket faciles |
| Frontend | **React + Vite + Tailwind + shadcn/ui** | UI moderne, rapide à itérer |
| Persistance Volarr | **SQLite** | Zéro dépendance, tient dans `/config` |
| Temps réel | **Server-Sent Events** | Progression des téléchargements, statut des services |

> L'agent peut proposer une alternative **justifiée** (ex : Go pour le backend) mais doit la documenter dans `docs/decisions/` (ADR).

---

## 🚀 Installation (cible)

### Développement actuel

Créer `config` et `data` avec votre utilisateur (`mkdir -p config data`), copier `.env.example` vers `.env` et adapter `PUID`/`PGID` à `id -u` / `id -g`. Puis lancer `docker compose up -d --build --wait`.

Le conteneur entier, supervision comprise, s’exécute sans root. Les cinq applications sont disponibles en interne ; l’accès au port 7000 arrive avec la phase 2. Soulseek reste déconnecté tant qu’un compte n’est pas configuré. Le test `docker compose exec -T volarr /usr/local/bin/volarr-smoke` contrôle les permissions, les sockets loopback, les hardlinks et le redémarrage après crash de chaque application. Voir [la décision de packaging](docs/decisions/0001-container-non-root.md).

```yaml
# docker-compose.yml
services:
  volarr:
    image: ghcr.io/nikodindon/volarr:0.1.0
    container_name: volarr
    restart: unless-stopped
    ports:
      - "7000:7000"
    environment:
      - PUID=1000          # id -u
      - PGID=1000          # id -g
      - TZ=Europe/Paris
    volumes:
      - ~/docker/volarr/config:/config
      - ~/data:/data       # médias + téléchargements (même volume = hardlinks)
    devices:
      - /dev/dri:/dev/dri  # accélération matérielle Jellyfin (optionnel)
```

```bash
docker compose up -d
# puis ouvrir http://localhost:7000
```

### Structure de `/data` (compatible hardlinks, inspirée des guides TRaSH)

```
/data
├── downloads/
│   ├── torrents/
│   └── soulseek/
└── media/
    ├── movies/
    ├── tv/
    └── music/
```

---

## 🗺️ Roadmap

> **Légende** : ⬜ à faire · 🟦 en cours · ✅ terminé
> Chaque phase doit être **fonctionnelle et testée** avant de passer à la suivante.

### 🔹 Phase 0 — Fondations du dépôt
- ✅ Initialiser le monorepo (`/docker`, `/backend`, `/frontend`, `/docs`)
- ✅ Configurer ESLint, Prettier, TypeScript strict, EditorConfig
- ✅ Mettre en place Git hooks (lint + tests avant commit) et Conventional Commits
- ✅ CI GitHub Actions : lint, tests, build de l'image Docker
- ✅ Rédiger `CONTRIBUTING.md` et le dossier `docs/decisions/` (ADR)

### 🔹 Phase 1 — Image Docker « all-in-one »
- ✅ Dockerfile multi-stage avec s6-overlay
- ✅ Installer Sonarr, Radarr, Prowlarr, Jellyfin, slskd (versions **épinglées** via `ARG`)
- ✅ Un service s6 par application, avec ordre de démarrage et health checks
- ✅ Gestion de `PUID` / `PGID` / `TZ` et des permissions sur `/config` et `/data`
- ✅ Chaque app configurée avec son `UrlBase` (`/apps/<nom>`) et bindée sur `127.0.0.1`
- ✅ Seul le port `7000` est exposé
- ⬜ Build multi-arch (`amd64`, `arm64`)
- ✅ **Critère de sortie** : `docker compose up` → les 5 apps répondent en interne, redémarrage automatique en cas de crash

### 🔹 Phase 2 — Reverse proxy & accès aux apps
- ⬜ Caddy qui route `/` → Volarr, `/apps/*` → chaque service
- ⬜ Support WebSocket / SignalR (Sonarr, Radarr, Jellyfin)
- ⬜ Gestion des headers (`X-Frame-Options`, CSP) pour pouvoir embarquer chaque app dans un `iframe`
- ⬜ Page de statut `/health` globale
- ⬜ **Critère de sortie** : chaque app est utilisable via `http://localhost:7000/apps/<nom>`

### 🔹 Phase 3 — Backend Volarr (API + orchestrateur)
- ⬜ API Fastify + schéma OpenAPI + validation (Zod)
- ⬜ Clients TypeScript typés pour Sonarr, Radarr, Prowlarr, Jellyfin, slskd
- ⬜ Récupération / génération automatique des **clés API** de chaque service depuis leurs configs
- ⬜ **Service de statut** : état, version, espace disque, santé de chaque app
- ⬜ Flux **SSE** pour le temps réel (downloads, événements)
- ⬜ Authentification Volarr (compte admin créé au premier lancement, sessions sécurisées)
- ⬜ Tests unitaires + tests d'intégration (mocks des APIs)
- ⬜ **Critère de sortie** : `GET /api/status` retourne l'état réel des 5 services

### 🔹 Phase 4 — Assistant de premier démarrage (auto-configuration)
- ⬜ Wizard : création du compte admin, choix des dossiers, langue, thème
- ⬜ Configuration automatique **Prowlarr → Sonarr / Radarr** (sync des indexeurs)
- ⬜ Ajout des dossiers racine (`/data/media/tv`, `/data/media/movies`) dans Sonarr / Radarr
- ⬜ Création des bibliothèques Jellyfin (Films, Séries, Musique) + utilisateur admin
- ⬜ Configuration de slskd (dossiers de téléchargement / partage, identifiants Soulseek saisis par l'utilisateur)
- ⬜ Branchement du client de téléchargement
- ⬜ Opération **idempotente** : relancer le wizard ne casse rien
- ⬜ **Critère de sortie** : de zéro à une stack fonctionnelle en moins de 5 minutes, sans ouvrir les UI natives

### 🔹 Phase 5 — Interface unifiée (cœur du projet)
- ⬜ Design system : thème sombre / clair, typographie, composants, animations sobres
- ⬜ Layout : sidebar, barre de recherche globale (`Ctrl+K`), notifications
- ⬜ **Dashboard** : services (statut), activité en cours, espace disque, dernières sorties
- ⬜ **Découvrir / Rechercher** : une barre → films, séries, musique ; bouton « Ajouter » en 1 clic
- ⬜ **Films** (Radarr) : grille, filtres, détail, monitoring, recherche manuelle de release
- ⬜ **Séries** (Sonarr) : grille, saisons / épisodes, monitoring
- ⬜ **Musique** (Soulseek) : recherche, résultats, téléchargement, file d'attente
- ⬜ **Téléchargements** : file unifiée (torrents + Soulseek) avec progression en temps réel
- ⬜ **Calendrier** : prochaines sorties séries / films
- ⬜ **Bibliothèque / Lecture** : accès Jellyfin (lecteur embarqué ou lien direct)
- ⬜ **Indexeurs** : vue simplifiée de Prowlarr
- ⬜ **Paramètres avancés** : accès aux UI natives via `iframe` (échappatoire pour tout ce que Volarr ne couvre pas encore)
- ⬜ Responsive (desktop, tablette, mobile) + accessibilité de base (clavier, contraste)
- ⬜ **Critère de sortie** : on peut chercher, ajouter, télécharger et regarder un film sans quitter Volarr

### 🔹 Phase 6 — Qualité de vie & intégrations
- ⬜ Notifications (Discord, Telegram, Gotify, e-mail)
- ⬜ Profils de qualité simplifiés (« Économique », « Équilibré », « Qualité max »)
- ⬜ Pipeline musique : Soulseek → renommage / tags → dossier Jellyfin
- ⬜ File de demandes (multi-utilisateurs, style Overseerr)
- ⬜ Sauvegarde / restauration de `/config` en un clic
- ⬜ Mises à jour : affichage des versions installées vs disponibles
- ⬜ Internationalisation (FR / EN)

### 🔹 Phase 7 — Sécurité & robustesse
- ⬜ Aucun service interne exposé hors de `127.0.0.1`
- ⬜ Chiffrement des secrets stockés (identifiants Soulseek, clés API)
- ⬜ Rate limiting, protection CSRF, en-têtes de sécurité
- ⬜ Container non-root, système de fichiers en lecture seule quand possible
- ⬜ Support HTTPS / reverse proxy externe (Traefik, Nginx Proxy Manager) documenté
- ⬜ Guide VPN (gluetun) pour le trafic de téléchargement

### 🔹 Phase 8 — Client de téléchargement (optionnel mais recommandé)
- ⬜ Embarquer **qBittorrent** (ou permettre de pointer vers un client existant)
- ⬜ Pré-configurer les catégories `sonarr` / `radarr`
- ⬜ Support SABnzbd pour l'usenet (option)
- ⬜ Afficher les téléchargements dans la vue unifiée

### 🔹 Phase 9 — Documentation & release
- ⬜ README final avec captures d'écran / GIF de démo
- ⬜ Documentation utilisateur (`/docs`) : installation, FAQ, dépannage
- ⬜ Publication de l'image sur GHCR / Docker Hub avec tags sémantiques
- ⬜ Changelog automatisé, release `v1.0.0`

---

## 🤖 Instructions pour l'agent de code

> Cette section est destinée à l'agent (Claude Code, Cursor, etc.) qui développe Volarr.

### Règles générales
1. **Suivre la roadmap dans l'ordre.** Ne pas commencer la phase N+1 tant que le critère de sortie de la phase N n'est pas validé.
2. **Un commit = une intention.** Format Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`…).
3. **Mettre à jour ce README** : cocher les cases (⬜ → ✅) au fur et à mesure.
4. **Tout doit être reproductible** : aucune étape manuelle cachée, tout passe par le Dockerfile, les scripts ou le wizard.
5. **Épingler toutes les versions** (images, binaires, dépendances) et documenter comment les mettre à jour.
6. **Ne jamais coder en dur** une clé API, un mot de passe ou un chemin absolu propre à une machine.
7. **Tester** : chaque fonctionnalité backend a des tests ; chaque phase se termine par un test de bout en bout (`docker compose up` sur une machine propre).
8. **En cas de doute d'architecture, poser la question** à l'utilisateur plutôt que de deviner, et consigner la décision dans `docs/decisions/`.

### Pièges connus à anticiper
- **Sonarr / Radarr / Prowlarr** exigent `UrlBase` pour fonctionner derrière un sous-chemin → le définir dans leur `config.xml` *avant* le premier démarrage.
- **Jellyfin** : définir l'URL de base dans la configuration réseau, et vérifier le comportement WebSocket derrière le proxy.
- **Hardlinks** : `downloads` et `media` doivent être sur le **même volume** (`/data`), sinon les imports copient au lieu de lier.
- **Permissions** : tout doit tourner sous `PUID/PGID`, sinon les fichiers deviennent illisibles pour l'utilisateur Linux.
- **iframes** : les apps envoient des en-têtes interdisant l'embarquement → les neutraliser côté Caddy, uniquement pour `127.0.0.1`.
- **slskd** : prévoir un port d'écoute Soulseek (`50300` par défaut) si l'utilisateur veut partager / être joignable.
- **Un container, plusieurs process** va à l'encontre de la philosophie Docker : documenter clairement ce compromis et rendre le logging de chaque service lisible (`docker logs` préfixé par service).

### Définition de « terminé » pour une tâche
- [ ] Le code fonctionne dans le container, pas seulement en local
- [ ] Les tests passent et le lint est propre
- [ ] La documentation est à jour
- [ ] Le README (roadmap) est mis à jour

---

## 📁 Structure prévue du dépôt

```
volarr/
├── docker/
│   ├── Dockerfile
│   ├── rootfs/
│   │   └── etc/s6-overlay/s6-rc.d/     # services s6 (sonarr, radarr, …)
│   └── caddy/Caddyfile
├── backend/                            # API Fastify + clients des services
│   ├── src/
│   └── tests/
├── frontend/                           # React + Vite + Tailwind
│   └── src/
├── docs/
│   └── decisions/                      # ADR
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🙏 Remerciements

Volarr n'existerait pas sans le travail des projets suivants :
[Sonarr](https://sonarr.tv) · [Radarr](https://radarr.video) · [Prowlarr](https://prowlarr.com) · [Jellyfin](https://jellyfin.org) · [slskd](https://github.com/slskd/slskd) · [LinuxServer.io](https://www.linuxserver.io) · [TRaSH Guides](https://trash-guides.info)

## 📄 Licence

MIT — voir [LICENSE](LICENSE).
