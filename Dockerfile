# ---- Build stage: install and compile native modules ----
FROM node:18-slim AS builder

WORKDIR /usr/src/app

# node:18-slim's Debian Bookworm is current/supported, so the
# archive.debian.org redirect that Stretch (node:12-slim) needed is gone.
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

# Puppeteer's bundled Chromium (an old revision pinned by puppeteer@1.x) is no
# longer reliably downloadable; we install Debian's chromium package in the
# runtime stage instead and point puppeteer at it via PUPPETEER_EXECUTABLE_PATH.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

RUN npm install

# ---- Runtime stage ----
FROM node:18-slim

RUN npm install -g pm2

RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /usr/src/app

# Create non-root user
RUN groupadd --system appgroup && useradd --system --create-home --gid appgroup appuser

COPY --from=builder /usr/src/app/node_modules ./node_modules

# public/presentation and public/chat (served directly by ballot-app via
# express.static('public'), see src/config/routes.js) plus their generated
# views/*.ejs wrappers must already be built before this COPY runs -- see the
# "Build Presentation/Chat SPAs" pipeline step. Building them inside `docker
# build` itself OOM-kills the nested Docker-in-Docker CI runner (same issue
# ballot-client hit; see its Dockerfile/pipeline for the equivalent fix).
COPY . .

COPY entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chown -R appuser:appgroup /usr/src/app && \
    chmod +x /usr/local/bin/entrypoint.sh

USER appuser

EXPOSE 9000

# K8s scales via replicas — PM2 runs a single process per pod (fork mode)
# Secrets are injected at runtime via Vault Agent sidecar into /vault/secrets/config.env
ENV PM2_INSTANCES=1
ENV PM2_EXEC_MODE=fork

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
