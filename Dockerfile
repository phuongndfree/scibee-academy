FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

FROM deps AS build-web
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
RUN npm run build

FROM deps AS build-api
RUN npx esbuild api/_server.ts --bundle --platform=node --target=node22 --format=esm --outfile=/out/server.mjs

FROM caddy:2-alpine AS web
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build-web /app/dist /srv

FROM node:22-alpine AS api
COPY --from=build-api /out/server.mjs /app/server.mjs
USER node
EXPOSE 8787
CMD ["node", "/app/server.mjs"]
