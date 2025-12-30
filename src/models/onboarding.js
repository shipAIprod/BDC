import Sequelize from 'sequelize';
import database from '../lib/database.js';

const Onboarding = database.define('onboarding', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: Sequelize.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  industry: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  useCases: {
    type: Sequelize.JSON,
    allowNull: true,
    defaultValue: null,
  },
  goals: {
    type: Sequelize.JSON,
    allowNull: true,
    defaultValue: null,
  },
  completedAt: {
    type: Sequelize.DATE,
    allowNull: true,
  },
  onboardingSyncedAt: {
    type: Sequelize.DATE,
    allowNull: true,
    field: 'onboarding_synced_at',
  },
}, {
  freezeTableName: true,
  createdAt: 'date_created',
  updatedAt: 'date_updated',
});

export default Onboarding;

