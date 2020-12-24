import Sequelize from 'sequelize';
import database from '../lib/database';

const Plan = database.define('plan', {
  externalId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  price: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  featureList: {
    type: Sequelize.TEXT,
    allowNull: true
  },
  recurringPrice: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  extraInfo: {
    type: Sequelize.STRING,
    allowNull: true
  },
  phoneNumberCount: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  tierId: {
    type: Sequelize.INTEGER
  },
  webOnly: {
    type: Sequelize.INTEGER,
    allowNull: true
  }
});

export default Plan;