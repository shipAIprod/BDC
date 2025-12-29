import Sequelize from 'sequelize';
import config from '../config/environment';

// Log pool config BEFORE creating Sequelize instance
console.log('[DB Config] Pool settings from config:', {
  max: config.sequelize.options.pool.max || 'NOT SET',
  min: config.sequelize.options.pool.min || 'NOT SET',
  idle: config.sequelize.options.pool.idle || 'NOT SET',
  acquire: config.sequelize.options.pool.acquire || 'NOT SET'
});

/** @type {import('sequelize').Sequelize} */
const sequelize = new Sequelize(
  config.sequelize.uri,
  config.sequelize.options
);

// Log pool config on startup
console.log('[DB Config] Pool settings:', config.sequelize.options.pool);

// Periodic pool status - query database for actual connection count
setInterval(async () => {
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
