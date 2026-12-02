# syntax=docker/dockerfile:1
# ---- build: Angular SSR production bundle (browser + self-contained Node server)
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---- runtime: Node only, non-root. The SSR server also proxies /api and /media to BACKEND_URL.
FROM node:24-alpine AS runtime
ENV NODE_ENV=production PORT=4201 BACKEND_URL=http://backend:8081
WORKDIR /app
COPY --from=build --chown=node:node /app/dist/frontend ./dist/frontend
USER node
EXPOSE 4201
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=6 \
  CMD wget -qO- http://127.0.0.1:4201/ >/dev/null || exit 1
CMD ["node", "dist/frontend/server/server.mjs"]
