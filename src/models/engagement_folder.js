import Sequelize from 'sequelize';
import database from '../lib/database.js';

const EngagementFolder = database.define('engagement_folder', {
  id: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  label: Sequelize.STRING,
  labelLowerCase: Sequelize.STRING,
  imageUrl: Sequelize.STRING,
  position: Sequelize.INTEGER,
  deleted: Sequelize.BOOLEAN,
  dateCreated: Sequelize.DATE,
  dateModified: Sequelize.DATE,
});

export default EngagementFolder;
