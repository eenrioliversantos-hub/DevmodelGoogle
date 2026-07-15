# ==============================================================
#  Nexus Platform — Dockerfile (Multi-Stage)
#  Estágio 1: Builder Node 20 (Vite build)
#  Estágio 2: Servidor Nginx Alpine (servir assets estáticos)
# ==============================================================

# ---- Stage 1: Builder ----
FROM node:20-alpine AS builder
WORKDIR /app

# Instala dependências primeiro (layer de cache separado do código-fonte)
COPY package*.json ./
RUN npm ci --silent

# Copia o restante do código-fonte
COPY . .

# Variáveis de build injetadas via --build-arg no docker build (ou secrets no CI)
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_STORAGE_BUCKET
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID
ARG VITE_FIREBASE_DATABASE_ID
ARG VITE_GEMINI_API_KEY

ENV VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY
ENV VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN
ENV VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID
ENV VITE_FIREBASE_STORAGE_BUCKET=$VITE_FIREBASE_STORAGE_BUCKET
ENV VITE_FIREBASE_MESSAGING_SENDER_ID=$VITE_FIREBASE_MESSAGING_SENDER_ID
ENV VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID
ENV VITE_FIREBASE_DATABASE_ID=$VITE_FIREBASE_DATABASE_ID
ENV VITE_GEMINI_API_KEY=$VITE_GEMINI_API_KEY

RUN npm run build

# ---- Stage 2: Production (Nginx) ----
FROM nginx:1.27-alpine AS production

# Remove default nginx site config
RUN rm /etc/nginx/conf.d/default.conf

# Copia nossa config customizada do Nginx (SPA fallback)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia o bundle Vite gerado na etapa de build
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
