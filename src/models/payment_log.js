import Sequelize from 'sequelize';
import database from '../lib/database.js'

let PaymentLog = database.define('payment_log', {
  userId: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  planId: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  amount: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  chargeId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  customerId: {
    type: Sequelize.STRING,
  },
  chargeId: {
    type: Sequelize.STRING,
  },
  cardId: {
    type: Sequelize.STRING,
  },
  brand: {
    type: Sequelize.STRING,
  },
  last4: {
    type: Sequelize.STRING
  },
  fingerprint: {
    type: Sequelize.STRING,
  },
  status: {
    type: Sequelize.STRING,
    allowNull: true
  },
  expMonth: {
    type: Sequelize.STRING,
  },
  expYear: {
    type: Sequelize.STRING,
  }
});


export default PaymentLog;
