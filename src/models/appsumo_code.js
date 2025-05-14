import Sequelize from 'sequelize';
import database from '../lib/database';

const AppSumoCode = database.define('appsumo_code', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true
  },
  redeemingUserId: Sequelize.INTEGER
}, {
  timestamps: true
});

export default AppSumoCode;
