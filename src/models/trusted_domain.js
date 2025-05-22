import Sequelize from 'sequelize';
import database from '../lib/database.js';

const TrustedDomain = database.define('trusted_domain', {
  url: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
});

export default TrustedDomain;
