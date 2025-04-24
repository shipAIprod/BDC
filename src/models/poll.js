import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';

let Poll = database.define('poll', {
  userId: Sequelize.INTEGER,
  isActive: Sequelize.BOOLEAN,
  stopDate: Sequelize.DATE,
  isDeleted: Sequelize.BOOLEAN,
  type: Sequelize.ENUM('poll', 'qa', 'wordCloud'),
  position: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 1
  },
  revision: Sequelize.INTEGER,
  label: Sequelize.STRING
});

Poll.beforeUpdate((poll, options) => {
  if (options.fields.includes('position')) {
      poll.updatedAt = poll._previousDataValues.updatedAt;
  }
});

User.hasMany(Poll, {foreignKey: 'userId'});

export default Poll;
