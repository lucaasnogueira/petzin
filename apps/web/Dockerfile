# syntax=docker/dockerfile:1
# Build a partir da raiz do monorepo: docker build -f apps/web/Dockerfile .

# ---------- 1) Build estático com Vite ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace apps/web --no-audit --no-fund
COPY apps/web apps/web
# O front é estático: o fuso do hotel entra no build (o compose passa o mesmo da API).
ARG VITE_HOTEL_TIMEZONE=America/Manaus
ENV VITE_HOTEL_TIMEZONE=$VITE_HOTEL_TIMEZONE
RUN npm run build --workspace apps/web

# ---------- 2) nginx serve os arquivos e faz proxy de /api para a API ----------
FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
