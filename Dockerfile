FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 DATA_DIR=/app/data
# pevné UID/GID 10010 (na nodio nepoužité; 1001 patří uživateli hermes), aby šlo na hostu nastavit vlastníka /srv/jinefotky/data
RUN addgroup -S -g 10010 app && adduser -S -u 10010 app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
RUN mkdir -p /app/data && chown app:app /app/data
USER app
EXPOSE 3000
CMD ["node", "server.js"]
