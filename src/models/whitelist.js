import Sequelize from 'sequelize';
import database from '../lib/database.js';
import AuthenticationUser from './authentication_user.js';

const Whitelist = database.define(
  'whitelist',
  {
    id: {
      type: Sequelize.STRING,
      primaryKey: true,
    },
    userId: {
      type: Sequelize.STRING,
      references: {
        model: 'authentication_users',
        key: 'userId',
      },
    },
    dateCreated: Sequelize.DATE,
    dateModified: Sequelize.DATE,
    name: Sequelize.STRING,
    participants: Sequelize.JSON,
  },
  {
    freezeTableName: true,
  }
);

Whitelist.belongsTo(AuthenticationUser, { foreignKey: 'userId' });

export default Whitelist;
