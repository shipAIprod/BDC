# Ballot App - Docker Setup

Express.js REST service for the ballot application with optional SPA development servers.

## Prerequisites

- Docker and Docker Compose
- Git

## Getting Started

### 1. Start the services

**Basic setup (API + Infrastructure):**

```bash
docker compose up -d
```

This will start:
- MySQL database (port 3306)
- Redis cache (port 6379)
- Ballot app (port 9000)

**With SPA development servers (optional):**

SPAs are in the `dev-spas` profile and won't start by default to save resources.

```bash
# Start with play SPA only
docker compose --profile dev-spas up -d ballot-play

# Start with presentation SPA only
docker compose --profile dev-spas up -d ballot-presentation

# Start with both SPAs
docker compose --profile dev-spas up -d
```

This will additionally start:
- **Play SPA** dev server (port 8081) - Polling/voting interface
- **Presentation SPA** dev server (port 8082) - Real-time results dashboard

Access the SPAs at:
- Play: http://localhost:8081
- Presentation: http://localhost:8082

**Note:** SPAs require Node 12 which may not be available on modern macOS. That's why they're dockerized.

### 2. Database Initialization

Place your SQL backup file in `docker/mysql/initdb/`:

```bash
docker/mysql/initdb/your-backup.sql
```

The database will automatically execute all `.sql` files in this directory on first startup. The directory is tracked in git but SQL files are ignored (see `.gitignore`).

**Note:** Initialization only runs when the MySQL data volume is empty. To reinitialize, remove the volume:

```bash
docker compose down -v
docker compose up -d
```

### ⚠️ Known Issue: Database Initialization Timing

On the **first startup** when the database is being initialized from backup SQL files, the database may not be fully ready when `ballot-app` starts, even though the MySQL healthcheck passes. This can cause connection errors.

**Solution:**

1. Wait for the database initialization to complete. Monitor the MySQL logs:

```bash
docker compose logs -f database
```

2. Look for messages indicating the initialization is complete (e.g., "ready for connections" or the SQL scripts finishing execution).

3. Once initialization is complete, restart the `ballot-app` container:

```bash
docker compose restart ballot-app
```

Alternatively, you can wait for initialization to complete before starting all services:

```bash
# Start only database and redis first
docker compose up -d database redis

# Monitor database logs until initialization is complete
docker compose logs -f database

# Once ready, start the app
docker compose up -d ballot-app
```

### 3. Run Database Migrations

After the database is initialized, run Sequelize migrations:

```bash
docker compose run --rm ballot-app npx sequelize-cli db:migrate
```

**Other migration commands:**

```bash
# Check migration status
docker compose run --rm ballot-app npx sequelize-cli db:migrate:status

# Rollback last migration
docker compose run --rm ballot-app npx sequelize-cli db:migrate:undo

# Rollback all migrations
docker compose run --rm ballot-app npx sequelize-cli db:migrate:undo:all
```

## Managing Dependencies

### Ballot App (Node.js backend)

All npm operations must be run inside the Docker container.

```bash
# Runtime dependency
docker compose run --rm ballot-app npm install package-name --save

# Development dependency
docker compose run --rm ballot-app npm install package-name --save-dev

# Uninstall
docker compose run --rm ballot-app npm uninstall package-name
```

### SPAs (Play & Presentation)

SPAs use a **Yarn Workspace** (`views/spas/`) with shared dependencies. Both projects share:
- Common stores (`views/spas/projects/common/`)
- Shared libraries (`views/spas/libs/`)
- Workspace dependencies (`@sentry/vue`, `@sentry/tracing`)

**Installing dependencies:**

```bash
# For play
docker compose run --rm ballot-play yarn add package-name

# For presentation
docker compose run --rm ballot-presentation yarn add package-name

# Workspace-level dependency (shared by all projects)
docker compose exec ballot-play sh -c "cd /usr/src/app/views/spas && yarn add -W package-name"
```

**Note:** Dependencies are installed in a Docker volume (`spas-node-modules`) and won't be visible on your host machine.

## Configuration

### Database Configuration

Database settings are in `config/config.json`. The `development` environment is configured to connect to the Docker MySQL service:

- Host: `database` (Docker service name)
- Port: `3306`
- Database: `ballot_local`
- Username: `admin`
- Password: `root`

### Environment Variables

#### Ballot App

Key environment variables are set in `docker-compose.yml`:

- `CACHE_URL`: Redis hostname (`redis`)
- `CACHE_PORT`: Redis port (`6379`)
- `DATABASE_URL`: MySQL connection string
- `NODE_ENV`: Set to `local` for development

#### SPAs (Play & Presentation)

- `VUE_APP_API_URL`: Backend API URL (`http://localhost:9000`)
- `CHOKIDAR_USEPOLLING`: File watching in Docker (`true`)
- `WDS_SOCKET_HOST`: WebSocket host for HMR (`localhost`)
- `WDS_SOCKET_PORT`: WebSocket port (8081 for play, 8082 for presentation)

## Useful Commands

### View logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f ballot-app
docker compose logs -f ballot-play
docker compose logs -f ballot-presentation
```

### Stop services

```bash
# Stop all
docker compose down

# Stop specific SPA
docker compose stop ballot-play
docker compose stop ballot-presentation
```

### Rebuild after Dockerfile changes

```bash
# Rebuild all
docker compose up --build

# Rebuild specific service
docker compose up --build ballot-play
docker compose up --build --profile dev-spas ballot-presentation
```

### Access container shell

```bash
docker compose exec ballot-app sh
docker compose exec ballot-play sh
docker compose exec ballot-presentation sh
```

### Check service status

```bash
docker compose ps
```

### Generate Presentation dev URL for a poll

During development, the Presentation SPA runs on its own dev server (`8082`), but the backend still expects the same `eId`-based presentation link used in production.
To avoid manual steps and keep behavior aligned with prod, use the helper script inside the `ballot-app` container:

```bash
docker compose exec ballot-app get_presentation_link <pollId>
# Example:
docker compose exec ballot-app get_presentation_link 9150
```

This command:
- Ensures a presentation link exists for the poll via `/presentation/poll/link`.
- Reads the generated hash (`eId`) and prints a dev URL like:
  `http://localhost:8082/static/presentation/poll?id=9150&eId=<hash>`

### Working with SPA profiles

```bash
# List all services (including profiled ones)
docker compose --profile dev-spas ps -a

# Stop SPAs but keep infrastructure running
docker compose stop ballot-play ballot-presentation

# Remove SPA containers and volumes
docker compose --profile dev-spas down -v
```

## Project Structure

```
ballot-app/
├── config/              # Configuration files
│   └── config.json      # Sequelize database config
├── docker/              # Docker-related files
│   ├── ballot-app/      # Backend (API) container image + helpers
│   │   ├── Dockerfile
│   │   ├── entrypoint.sh
│   │   └── get_presentation_link.sh
│   ├── mysql/
│   │   └── initdb/      # SQL initialization scripts
│   ├── play/
│   │   ├── Dockerfile
│   │   └── entrypoint.sh
│   └── presentation/
│       ├── Dockerfile
│       └── entrypoint.sh
├── migrations/          # Sequelize migration files
├── src/                 # Application source code
├── views/
│   ├── spas/            # Yarn Workspace for SPAs
│   │   ├── package.json # Workspace root with shared deps
│   │   ├── yarn.lock
│   │   ├── libs/        # Shared libraries
│   │   └── projects/
│   │       ├── common/  # Shared stores and classes
│   │       ├── play/    # Play SPA
│   │       └── presentation/ # Presentation SPA
│   └── nextgen/         # Additional assets
└── docker-compose.yml   # Docker Compose configuration
```

## Troubleshooting

### Database connection errors

- Ensure MySQL service is healthy: `docker compose ps`
- Check MySQL logs: `docker compose logs database`
- Verify database is initialized: Check if tables exist after initialization
- **First-time initialization:** If this is the first startup with a backup SQL file, the database may still be initializing. Wait for initialization to complete (see "Known Issue: Database Initialization Timing" above) and restart `ballot-app`:
  
  ```bash
  docker compose restart ballot-app
  ```

### Port conflicts

If ports 3306, 6379, 9000, 8081, or 8082 are already in use, modify the port mappings in `docker-compose.yml`.

### Node modules issues

If you encounter native module errors, the entrypoint script will automatically rebuild them. To manually rebuild:

```bash
docker compose exec ballot-app npm rebuild
```

### SPA Hot Module Replacement (HMR) not working

**Symptoms:** Changes to files don't trigger automatic reload in browser.

**Solution:**
- File watching uses polling mode (`CHOKIDAR_USEPOLLING=true`)
- If changes aren't detected, restart the container:
  
  ```bash
  docker compose restart ballot-play
  # or
  docker compose restart ballot-presentation
  ```

### SPA WebSocket connection errors

**Symptoms:** Browser console shows errors like `GET http://172.18.0.3:8081/sockjs-node/info net::ERR_CONNECTION_TIMED_OUT`

**Solution:**
- This is already configured in `vue.config.js` with `devServer.sockHost: 'localhost'`
- Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)
- Restart the SPA container

### SPA compilation errors with shared dependencies

**Symptoms:** `Cannot find module '@sentry/vue'` or similar errors for workspace dependencies.

**Solution:**
The entrypoint script automatically installs workspace dependencies on first run. If issues persist:

```bash
# Reinstall workspace dependencies
docker compose exec ballot-play sh -c "cd /usr/src/app/views/spas && yarn install"

# Or restart to trigger entrypoint
docker compose restart ballot-play
```

### SPAs not starting (profiled services)

**Symptom:** `docker compose up` doesn't start play or presentation.

**Cause:** They're in the `dev-spas` profile and won't start by default.

**Solution:**
```bash
docker compose --profile dev-spas up -d ballot-play
docker compose --profile dev-spas up -d ballot-presentation
```

### URIError warnings in SPA logs

**Symptoms:** `URIError: Failed to decode param '/static/js/fakeOffice.js%3C%-%20versionSuffix%20%3E'`

**Explanation:** This is harmless noise from webpack-dev-server trying to process EJS templates. It doesn't prevent compilation or runtime functionality. You can safely ignore it.

### SPA performance issues on macOS

**Symptoms:** Slow hot-reload, high CPU usage.

**Explanation:** File watching with polling (`CHOKIDAR_USEPOLLING`) is less efficient than native file events but necessary for Docker on macOS.

**Mitigation:** 
- Increase `CHOKIDAR_INTERVAL` in `docker-compose.yml` (default: 200ms)
- Use profiles to only run SPAs when actively developing them
