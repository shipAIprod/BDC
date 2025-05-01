import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UptimeDomain = database.define('uptime_domain', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  url: Sequelize.STRING,
  httpStatus: Sequelize.INTEGER,
  method: Sequelize.STRING,
  requestDateTime: Sequelize.DATE,
});

export default UptimeDomain;
