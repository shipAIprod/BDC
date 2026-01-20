Express Service
===============

Boilerplate for building ExpressJS based REST services.

## Icon Gallery

The icon gallery is generated from source images using a build script.

### Generating Icons

To build the icon gallery:

```bash
node scripts/build_icon_gallery.js
```

### How It Works

1. **Source Images**: Place PNG source images in `scripts/icon_sources/{category}/` directories, where `{category}` is the category name (e.g., `banking`, `sport-icons`).

2. **Output**: The script generates:
   - Small thumbnails (64x64px) in `public/img/gallery/{category}/{icon-id}/small.png`
   - Large images (256x256px) in `public/img/gallery/{category}/{icon-id}/large.png`
   - Index file: `public/img/gallery/icons.index.json`

3. **Cache Busting**: Each build automatically adds a timestamp version parameter (`?v={timestamp}`) to all image URLs in the index. This ensures browsers automatically reload updated images when the gallery is rebuilt.

4. **Metadata**: The `icons.index.json` file contains:
   - Icon ID, name, and keywords
   - Category information
   - URLs for small and large versions (with version parameter)

### Requirements

- Node.js 12.x
- `sharp` package (for image processing)

### Notes

- The script cleans the output directory before generating new files
- Icon names are automatically converted from kebab-case to Title Case
- Keywords are extracted from the filename (split by `-` or `_`)
- This script should NOT be run in production; it's a build-time tool

## Testing

The project uses **Mocha** as the test framework with **Chai** for assertions and **Sinon** for mocking. Tests are located in `src/**/*.test.js` files and use an in-memory SQLite database.

### Prerequisites

1. Install dependencies:
```bash
npm install
```

2. Ensure Node.js is installed (project uses Node 12 based on CI config)

### Running Tests

#### Basic Test Command

Run all tests:
```bash
npm test
```

This executes:
```bash
NODE_ENV=test mocha --require babel-register --require ./test/setup.js 'src/**/*.test.js' --recursive --exit
```

#### Watch Mode

Run tests in watch mode (re-runs on file changes):
```bash
npm run test:watch
```

### Test Configuration

#### Test Setup (`test/setup.js`)

- Configures Chai with Sinon-Chai plugin
- Creates a Sinon sandbox for mocking
- Mocks external dependencies:
  - `socket.io-emitter` (avoids Redis requirement)
  - `twilio` module
- Sets default Redis environment variables for tests

#### Database Configuration

Tests automatically use **SQLite in-memory database** when `NODE_ENV=test`:
- No external database setup required
- Database is created fresh for each test run
- Configured in `src/lib/database.js` (lines 5-23)

#### Test Files Location

- Pattern: `src/**/*.test.js`
- Example: `src/routes/api/poll.test.js` (326 lines of tests)
- Other test files:
  - `src/controllers/ace/event.test.js`
  - `src/controllers/ace/actions.test.js`

### Test Structure

Tests use standard Mocha structure:
- `describe()` blocks for test suites
- `it()` blocks for individual tests
- `before()` / `beforeEach()` hooks for setup
- `after()` / `afterEach()` hooks for cleanup

### CI/CD Integration

Tests run automatically in Bitbucket Pipelines on:
- `staging` branch
- `DJA-staging` branch

Command used: `npm test || echo "Backend tests completed with warnings"`

