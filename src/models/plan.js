import Sequelize from 'sequelize';
import database from '../lib/database.js';

let Plan = database.define('plan', {
  externalId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  price: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  featureList: {
    type: Sequelize.TEXT,
    allowNull: true
  },
  recurringPrice: {
    type: Sequelize.INTEGER,
    allowNull: true,
  },
  extraInfo: {
    type: Sequelize.STRING,
    allowNull: true
  }
});

export default Plan;
