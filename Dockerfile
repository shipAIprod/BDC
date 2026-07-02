# ---- Build stage: install and compile native modules ----
FROM node:12-slim AS builder

WORKDIR /usr/src/app


# node:12-slim's Debian Stretch is EOL; deb.debian.org/security.debian.org no
# longer serve it, only archive.debian.org does.
RUN sed -i -e 's|deb.debian.org|archive.debian.org|g' \
    -e 's|security.debian.org|archive.debian.org|g' \
    -e '/updates/d' /etc/apt/sources.list \
    && apt-get -o Acquire::Check-Valid-Until=false update && apt-get install -y --no-install-recommends \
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
FROM node:12-slim

RUN npm install -g pm2

RUN sed -i -e 's|deb.debian.org|archive.debian.org|g' \
    -e 's|security.debian.org|archive.debian.org|g' \
    -e '/updates/d' /etc/apt/sources.list \
    && apt-get -o Acquire::Check-Valid-Until=false update && apt-get install -y --no-install-recommends \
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
