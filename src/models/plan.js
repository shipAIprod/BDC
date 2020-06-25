import Sequelize from 'sequelize';
import database from '../lib/database';
import * as planLib from '../lib/plans';

const Plan = database.define('plan', {
  externalId: {
    type: Sequelize.STRING,
    allowNull: true,
  },
  price: {
    type: Sequelize.INTEGER,
    allowNull: true,
  },
  featureList: {
    type: Sequelize.TEXT,
    allowNull: true,
  },
  recurringPrice: {
    type: Sequelize.INTEGER,
    allowNull: true,
  },
  extraInfo: {
    type: Sequelize.STRING,
    allowNull: true,
  },
  phoneNumberCount: {
    type: Sequelize.INTEGER,
    allowNull: true,
  },
  tierId: {
    type: Sequelize.INTEGER,
  },
});

Plan.prototype.isFree = function() {
  return planLib.isFree(this.price);
};

export default Plan;
