import Sequelize from 'sequelize';
import config from '../config/environment';

// Custom logging function - only log UPDATE/DELETE operations and errors
const customLogger = (msg) => {
  const message = typeof msg === 'string' ? msg : msg.message || JSON.stringify(msg);

  // Log all errors
  if (message.includes('Error') || message.includes('error') || message.includes('ERROR')) {
    console.error('[DB ERROR]', message);
    return;
  }

  if (false){
    // Log UPDATE operations
    if (message.match(/UPDATE\s+/i)) {
      console.log('[DB UPDATE]', message);
      return;
    }

    // Log DELETE operations
    if (message.match(/DELETE\s+/i)) {
      console.log('[DB DELETE]', message);
      return;
    }

    // Log INSERT operations
    if (message.match(/INSERT\s+/i)) {
      console.log('[DB INSERT]', message);
      return;
    }
  }

  // Don't log SELECT queries (too verbose)
  // Don't log other operations
};

// Force SQLite in-memory database for tests
const dbConfig = process.env.NODE_ENV === 'test' 
  ? { 
      uri: 'sqlite::memory:', 
      options: { 
        dialect: 'sqlite', 
        logging: false,
        storage: ':memory:',
        foreignKeys: false, // Disable foreign key constraints for SQLite tests
        pool: {
          max: 5,
          min: 0,
          idle: 10000
        },
        define: {
          timestamps: true,
          paranoid: true
        }
      } 
    }
  : config.sequelize;

/** @type {import('sequelize').Sequelize} */
const sequelize = new Sequelize(
  dbConfig.uri,
  process.env.NODE_ENV === 'test'
    ? dbConfig.options
    : { ...dbConfig.options, logging: customLogger }
);

// Periodic pool status - query database for actual connection count
const logVerbose = () => process.env.LOG_VERBOSE === '1' || process.env.LOG_VERBOSE === 'true';
setInterval(async () => {
  if (!logVerbose()) return;
  try {
    const [results] = await sequelize.query("SHOW STATUS LIKE 'Threads_connected'");
    const threadsConnected = results[0].Value ? parseInt(results[0].Value, 10) : 0;

    // Also try to get pool info
    const pool = sequelize.connectionManager.pool;
    const poolInfo = {
      size: pool.size,
      available: pool.available,
      borrowed: pool.borrowed,
      pending: pool.pending,
      max: pool.max,
      min: pool.min
    };

    console.log(`[DB Pool Status] DB Threads Connected: ${threadsConnected}, Pool Info:`, JSON.stringify(poolInfo));
  } catch (err) {
    // If query fails, just log pool object structure for debugging
    const pool = sequelize.connectionManager.pool;
    console.log(`[DB Pool Status] Pool object keys:`, Object.keys(pool || {}));
  }
}, 5000);

export default sequelize;
