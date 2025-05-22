import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UptimeDomain = database.define('uptime_domain', {
  url: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  httpStatus: Sequelize.INTEGER,
  method: Sequelize.STRING,
  requestDateTime: Sequelize.DATE,
});

export default UptimeDomain;
