# Ballot App - Docker Setup


## Prerequisites

- Docker and Docker Compose

## Getting Started

### 1. Start the services

```bash
docker compose up -d
```

This will start:
- MySQL database (port 3306)
- Redis cache (port 6379)
- Ballot app (port 9000)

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

All npm operations must be run inside the Docker container.

### Install a package

```bash
# Runtime dependency
docker compose run --rm ballot-app npm install package-name --save

# Development dependency
docker compose run --rm ballot-app npm install package-name --save-dev
```

### Uninstall a package

```bash
docker compose run --rm ballot-app npm uninstall package-name
```

### Update package.json

After installing/uninstalling, `package.json` and `package-lock.json` will be updated in your local directory. The `node_modules` directory lives in a Docker volume and is not visible on your host machine.

## Configuration

### Database Configuration

Database settings are in `config/config.json`. The `development` environment is configured to connect to the Docker MySQL service:

- Host: `database` (Docker service name)
- Port: `3306`
- Database: `ballot_local`
- Username: `admin`
- Password: `root`

### Environment Variables

Key environment variables are set in `docker-compose.yml`:

- `CACHE_URL`: Redis hostname (`redis`)
- `CACHE_PORT`: Redis port (`6379`)
- `DATABASE_URL`: MySQL connection string
- `NODE_ENV`: Set to `local` for development

## Useful Commands

### View logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f ballot-app
```

### Stop services

```bash
docker compose down
```

### Rebuild after Dockerfile changes

```bash
docker compose up --build
```

### Access container shell

```bash
docker compose exec ballot-app sh
```

### Check service status

```bash
docker compose ps
```

## Project Structure

```
ballot-app/
├── config/              # Configuration files
│   └── config.json      # Sequelize database config
├── docker/              # Docker-related files
│   ├── Dockerfile       # Application container image
│   ├── entrypoint.sh    # Container entrypoint script
│   └── mysql/
│       └── initdb/      # SQL initialization scripts
├── migrations/          # Sequelize migration files
├── src/                 # Application source code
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

If ports 3306, 6379, or 9000 are already in use, modify the port mappings in `docker-compose.yml`.

### Node modules issues

If you encounter native module errors, the entrypoint script will automatically rebuild them. To manually rebuild:

```bash
docker compose exec ballot-app npm rebuild
```

