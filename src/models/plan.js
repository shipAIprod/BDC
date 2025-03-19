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
  mediumId: {
    type: Sequelize.INTEGER
  },
  needToContact: {
    type: Sequelize.BOOLEAN
  },
  SKU: {
    type: Sequelize.STRING,
    allowNull: true
  },
  deprecated: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
});

export default Plan;
