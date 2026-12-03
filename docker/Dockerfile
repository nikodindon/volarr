ARG JELLYFIN_VERSION=12.4
FROM jellyfin/jellyfin:${JELLYFIN_VERSION}@sha256:fea863d0cd9ec445985d9c75fc6ed64e38a1d2766cf0c250a33d553f4fc1b771 AS jellyfin

FROM node:22.23.3-bookworm-slim AS foundation
WORKDIR /workspace
COPY package*.json tsconfig.json eslint.config.mjs .prettierignore ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY scripts scripts
RUN npm ci
CMD ["npm", "run", "check"]

FROM --platform=$BUILDPLATFORM debian:bookworm-slim@sha256:e67eeead736ff7bbe258ef088bff683635c561b1fcfefad0806c1df4ab49ce0e AS assets
ARG TARGETARCH
ARG S6_VERSION=3.2.3.2
ARG SONARR_VERSION=4.0.20.3014
ARG RADARR_VERSION=7.0.3.10918
ARG PROWLARR_VERSION=3.1.0.5799
ARG SLSKD_VERSION=0.26.2
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl unzip xz-utils && rm -rf /var/lib/apt/lists/*
COPY docker/scripts/download docker/scripts/assets.sha256 /build/
RUN sh /build/download
COPY docker/scripts /build
RUN sh /build/services

# Copy files without inheriting Jellyfin's exposed ports, volumes or entrypoint.
FROM scratch AS runtime
COPY --from=jellyfin / /
COPY --from=assets /rootfs/ /
ENV PATH=/command:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin \
    HOME=/config/home TZ=Etc/UTC LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8 \
    S6_BEHAVIOUR_IF_STAGE2_FAILS=2 S6_CMD_WAIT_FOR_SERVICES_MAXTIME=180000 \
    JELLYFIN_DATA_DIR=/config/jellyfin JELLYFIN_CACHE_DIR=/config/jellyfin/cache \
    JELLYFIN_CONFIG_DIR=/config/jellyfin/config JELLYFIN_LOG_DIR=/config/jellyfin/log \
    JELLYFIN_WEB_DIR=/jellyfin/jellyfin-web JELLYFIN_FFMPEG=/usr/lib/jellyfin-ffmpeg/ffmpeg \
    XDG_CACHE_HOME=/config/home/cache
USER 1000:1000
EXPOSE 7000
HEALTHCHECK --interval=10s --timeout=12s --start-period=120s --retries=3 CMD ["/usr/local/bin/volarr-health"]
ENTRYPOINT ["/init"]
