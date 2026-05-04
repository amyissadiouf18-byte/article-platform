# ─────────────────────────────────────────────
# Stage 1 — deps : installation des dépendances
# ─────────────────────────────────────────────
FROM node:20-alpine AS deps

# Nécessaire pour bcryptjs (compilation native)
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copier uniquement les fichiers de dépendances pour profiter du cache Docker
COPY package.json package-lock.json ./

RUN npm ci --frozen-lockfile

# ─────────────────────────────────────────────
# Stage 2 — builder : compilation Next.js
# ─────────────────────────────────────────────
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /app

# Récupérer les node_modules du stage précédent
COPY --from=deps /app/node_modules ./node_modules

# Copier tout le code source
COPY . .

# Variables d'environnement nécessaires au build
# (valeurs fictives pour le build, remplacées au runtime)
ENV NEXTAUTH_SECRET=build-time-secret-placeholder
ENV NEXTAUTH_URL=http://localhost:3000
ENV DATABASE_URL=file:./data/db.json
ENV NODE_ENV=production

# Activer le output standalone de Next.js (image plus légère)
RUN echo "import type { NextConfig } from 'next';\nconst nextConfig: NextConfig = {\n  eslint: { ignoreDuringBuilds: true },\n  typescript: { ignoreBuildErrors: true },\n  transpilePackages: ['swagger-ui-react'],\n  output: 'standalone',\n};\nexport default nextConfig;" > next.config.ts

RUN npm run build

# ─────────────────────────────────────────────
# Stage 3 — runner : image de production légère
# ─────────────────────────────────────────────
FROM node:20-alpine AS runner

RUN apk add --no-cache libc6-compat

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Créer un utilisateur non-root pour la sécurité
RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 nextjs

# Copier les fichiers statiques publics
COPY --from=builder /app/public ./public

# Copier le build standalone (inclut server.js + node_modules minimaux)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Créer le dossier data et y mettre la base initiale
RUN mkdir -p /app/data && \
    echo '{"users":[],"articles":[]}' > /app/data/db.json && \
    chown -R nextjs:nodejs /app/data

USER nextjs

EXPOSE 3000

# Démarrer avec le serveur standalone Next.js
CMD ["node", "server.js"]
