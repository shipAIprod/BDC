import Sequelize from 'sequelize';
import database from '../lib/database.js';

const ScheduledTask = database.define('scheduled_task', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  taskId: Sequelize.STRING,
  createdAt: Sequelize.DATE,
  email: Sequelize.STRING,
  isProcessed: Sequelize.INTEGER,
  payload: Sequelize.JSON,
  type: Sequelize.STRING,
});

export default ScheduledTask;
