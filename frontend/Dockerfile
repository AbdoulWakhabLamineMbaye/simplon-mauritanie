# Site vitrine : rendu serveur (TanStack Start + Nitro), servi par Node.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Variables lues au build (adresse de l'API, du site, mesure d'audience, captcha).
ARG VITE_API_BASE_URL
ARG VITE_SITE_URL
ARG VITE_BACKOFFICE_URL=""
ARG VITE_GA_MEASUREMENT_ID=""
ARG VITE_RECAPTCHA_SITE_KEY=""
RUN npm run build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
