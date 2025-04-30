import Sequelize from 'sequelize';

import database from '../lib/database';

const Group = database.define('group', {
  groupId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: Sequelize.STRING
}, {
  timestamps: false
});

export default Group;
