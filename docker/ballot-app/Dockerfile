FROM node:18

# Install PM2 and sequelize-cli globally
RUN npm install -g pm2 sequelize-cli

# node:18's Debian Bookworm is current/supported -- no archive.debian.org
# redirect needed (that was only required for node:12's EOL Stretch).

# Install build dependencies for sharp
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Create working directory
WORKDIR /usr/src/app

# Copy dependency configuration files
COPY package*.json ./

# Install dependencies
RUN npm install

# Rebuild native modules to ensure they're compiled for the container's architecture
RUN npm rebuild sharp mysql2

# Copy entrypoint script first and set permissions
COPY docker/ballot-app/entrypoint.sh /usr/src/app/entrypoint.sh
RUN chmod +x /usr/src/app/entrypoint.sh

# Helper script for developers: get_presentation_link
COPY docker/ballot-app/get_presentation_link.sh /usr/local/bin/get_presentation_link
RUN chmod +x /usr/local/bin/get_presentation_link

# Copy the rest of the application
COPY . .

# Expose application port
EXPOSE 9000

# Entrypoint will be overridden by docker-compose to use mounted volume
CMD ["pm2-runtime", "start", "ecosystem.config.js", "--env", "docker"]


