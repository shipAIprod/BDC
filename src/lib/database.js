import Sequelize from 'sequelize';
import config from '../config/environment';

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
  dbConfig.options
);

export default sequelize;
