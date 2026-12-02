# syntax=docker/dockerfile:1
# Build from the repository root:
#   docker build -f apps/api/Dockerfile .

ARG NODE_VERSION=26

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app

# Workspace manifests only, so the dependency layers stay cached until they change.
FROM base AS manifests
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

FROM manifests AS build
RUN --mount=type=cache,target=/root/.npm npm ci --workspace apps/api
COPY apps/api apps/api
RUN npm run db:generate --workspace apps/api \
 && npm run build --workspace apps/api

FROM manifests AS prod-deps
# The mkdir keeps the COPY below valid when npm hoists every package to the root.
RUN --mount=type=cache,target=/root/.npm npm ci --workspace apps/api --omit=dev \
 && mkdir -p apps/api/node_modules

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=prod-deps --chown=node:node /app/apps/api/node_modules apps/api/node_modules
COPY --from=prod-deps --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/apps/api/dist apps/api/dist
# Schema, migrations and config, so this image can run `npm run db:deploy`.
COPY --chown=node:node apps/api/package.json apps/api/prisma7.config.ts apps/api/
COPY --chown=node:node apps/api/prisma apps/api/prisma
COPY --chown=node:node apps/api/src/shared/database/schema.prisma apps/api/src/shared/database/
COPY --chown=node:node apps/api/scripts apps/api/scripts

WORKDIR /app/apps/api
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
