import Sequelize from 'sequelize';
import database from '../lib/database.js';

const ScheduledTask = database.define('scheduled_task', {
  taskId: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  createdAt: Sequelize.DATE,
  email: Sequelize.STRING,
  isProcessed: Sequelize.INTEGER,
  payload: Sequelize.JSON,
  type: Sequelize.STRING,
});

export default ScheduledTask;
