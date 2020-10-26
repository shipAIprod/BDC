import Sequelize from 'sequelize';
import database from '../lib/database';
import User from './user';

const Invite = database.define('invite', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  externalEmail: {
    type: Sequelize.STRING,
    allowNull: false
  },
  token: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true
  },
  isDeleted: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  invitedUserId: Sequelize.INTEGER
}, {
  timestamps: true
});

Invite.hasOne(User, {
  sourceKey: 'invitedUserId',
  foreignKey: 'userId'
});

export default Invite;
