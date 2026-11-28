# ==========================================================================
# Saber+ — imagem única (site React + API Node/Express + Socket.io)
#
# Estágio 1 (build): instala tudo e gera a pasta dist/ com o Vite.
# Estágio 2 (final): só dependências de produção + backend + dist/.
# ==========================================================================

# ---------- 1) BUILD DO FRONT ----------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY index.html vite.config.js eslint.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

# ---------- 2) IMAGEM FINAL ----------
FROM node:22-alpine AS final
ENV NODE_ENV=production \
    PORT=3001
WORKDIR /app

# wget para o HEALTHCHECK (já vem no busybox do alpine) e tini para sinais
RUN apk add --no-cache tini

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

COPY backend ./backend
COPY --from=build /app/dist ./dist

# pastas que o servidor escreve (imagens enviadas e backups) — sem root
RUN rm -rf backend/uploads backend/backups backend/.env \
 && mkdir -p backend/uploads backend/backups \
 && chown -R node:node backend/uploads backend/backups
USER node

EXPOSE 3001
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3001/healthz || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "backend/server.js"]
