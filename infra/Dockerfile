# syntax=docker/dockerfile:1
# Depuis la racine : docker build -f infra/Dockerfile -t theportfolio .
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Version complète : origine de l'API (voir infra/docker-compose.full.yml). Vide : version statique.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:stable-alpine
# Correctifs de sécurité parus depuis la publication de l'image de base.
RUN apk upgrade --no-cache
# infra/nginx.full.conf ajoute le relais /api/ vers le service api de la version complète.
ARG NGINX_CONF=infra/nginx.conf
COPY ${NGINX_CONF} /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
ENTRYPOINT ["nginx", "-g", "daemon off;"]
