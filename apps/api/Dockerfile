# Build context is the repo root: docker build -f apps/api/Dockerfile .
FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app
# Manifests first so dependency layers stay cached while only source changes
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/

FROM base AS build
RUN pnpm install --frozen-lockfile --filter api
COPY apps/api apps/api
RUN pnpm --filter api build

FROM base AS prod-deps
RUN pnpm install --frozen-lockfile --prod --filter api

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
# pnpm symlinks apps/api/node_modules into the root store, so keep both paths
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=prod-deps --chown=node:node /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build --chown=node:node /app/apps/api/package.json /app/apps/api/dist ./apps/api/
WORKDIR /app/apps/api
USER node
EXPOSE 3000
CMD ["node", "main.js"]
