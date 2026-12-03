FROM node:22.23.3-bookworm-slim AS foundation
WORKDIR /workspace
COPY package*.json tsconfig.json eslint.config.mjs .prettierignore ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY scripts scripts
RUN npm ci
CMD ["npm", "run", "check"]
