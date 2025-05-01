import Sequelize from 'sequelize';
import database from '../lib/database.js';

const TrustedDomain = database.define('trusted_domain', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  url: Sequelize.STRING,
});

export default TrustedDomain;
