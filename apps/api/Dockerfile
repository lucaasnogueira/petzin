# syntax=docker/dockerfile:1
# Build a partir da raiz do monorepo: docker build -f apps/api/Dockerfile .

# ---------- 1) Dependências completas + build ----------
FROM node:22-alpine AS build
WORKDIR /app
# Só os manifests primeiro: a camada de npm ci fica em cache enquanto as dependências não mudam.
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace apps/api --no-audit --no-fund
COPY apps/api apps/api
RUN npm run build --workspace apps/api

# ---------- 2) Somente dependências de produção ----------
FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace apps/api --omit=dev --no-audit --no-fund && npm cache clean --force

# ---------- 3) Imagem final enxuta, sem compilador nem devDependencies ----------
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/package.json ./
COPY --from=build /app/apps/api/package.json ./apps/api/
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY apps/api/drizzle ./apps/api/drizzle
WORKDIR /app/apps/api

# Não roda como root.
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

# Aplica migrations e o seed (idempotentes) antes de subir: `docker compose up` deixa tudo pronto.
CMD ["sh", "-c", "node dist/database/scripts/migrate.js && node dist/database/scripts/seed.js && exec node dist/main.js"]
