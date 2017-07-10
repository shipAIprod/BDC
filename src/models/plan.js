import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Plan = database.define('plan', {
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  externalId: {
    type: Sequelize.BOOLEAN,
    allowNull: true
  },
  price: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
  },
  featureList: {
    type: Sequelize.TEXT,
    allowNull: true

  },
  extraInfo: {
    type: Sequelize.STRING,
    allowNull: true

  }
});


export default Plan;
