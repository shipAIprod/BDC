import Sequelize from 'sequelize';
import database from '../lib/database.js';

let Asset = database.define('asset', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uri: Sequelize.STRING,
  type: Sequelize.STRING,
  label: Sequelize.STRING,
  bucketKey: Sequelize.STRING,
  hidden: {
    type: Sequelize.BOOLEAN,
    default: false
  }
}, {
  timestamps: false
});

export default Asset;
