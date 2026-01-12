FROM node:12

# Workdir inside the container
WORKDIR /usr/src/app

# Copy workspace configuration
COPY views/spas/package*.json ./views/spas/
COPY views/spas/yarn.lock ./views/spas/

# Copy all project package files for workspace
COPY views/spas/projects/play/package*.json ./views/spas/projects/play/
COPY views/spas/projects/presentation/package*.json ./views/spas/projects/presentation/

# Install workspace dependencies (installs everything including shared deps)
WORKDIR /usr/src/app/views/spas
RUN yarn install

# Copy views and public directory structure for asset references
COPY views/nextgen ./views/nextgen
COPY public ./public

# Fix file watcher inside Docker (required for Webpack/Vue CLI)
ENV CHOKIDAR_USEPOLLING=true
ENV CHOKIDAR_INTERVAL=200
ENV NODE_ENV=development

EXPOSE 8082

# Copy entrypoint script
COPY docker/presentation/entrypoint.sh /usr/local/bin/entrypoint-presentation.sh
RUN chmod +x /usr/local/bin/entrypoint-presentation.sh

# Use entrypoint to install dependencies and start server
ENTRYPOINT ["/usr/local/bin/entrypoint-presentation.sh"]

