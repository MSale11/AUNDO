FROM node:22-alpine AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci && npx prisma generate

FROM base AS development

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]

FROM base AS migration

COPY . .

CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS build

COPY . .

ENV APP_URL="http://127.0.0.1:3000" \
    BETTER_AUTH_SECRET="docker-build-only-better-auth-secret-with-32-characters" \
    DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/sales_fce?schema=public" \
    PAYMENT_PROVIDER="mock" \
    MAIL_TRANSPORT="mock" \
    ALLOW_MOCK_SERVICES="true"

RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME="0.0.0.0" \
    PORT=3000

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs && mkdir -p /data/uploads && chown -R nextjs:nodejs /data/uploads

COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
