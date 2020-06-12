import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Feature = database.define('feature', {
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  displayName: {
    type: Sequelize.STRING
  },
  extra: {
    type: Sequelize.BOOLEAN
  },
  description: {
    type: Sequelize.STRING
  },
  hidden: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: false,
});

export default Feature;
