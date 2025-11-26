import Sequelize from 'sequelize';
import database from '../lib/database.js';

const Whitelist = database.define(
  'whitelist',
  {
    id: {
      type: Sequelize.STRING,
      primaryKey: true,
    },
    userId: Sequelize.STRING,
    dateCreated: Sequelize.DATE,
    dateModified: Sequelize.DATE,
    name: Sequelize.STRING,
    participants: Sequelize.JSON,
  },
  {
    freezeTableName: true,
  }
);

export default Whitelist;
