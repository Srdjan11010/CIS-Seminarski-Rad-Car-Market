FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
# Ako postoji package-lock.json -> npm ci, inače fallback na npm install
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
ENV PORT=8081
RUN apk add --no-cache wget
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://localhost:8081/health || exit 1
CMD ["node", "src/index.js"]
