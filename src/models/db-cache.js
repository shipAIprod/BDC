import Sequelize from 'sequelize';
import database from '../lib/database';

const DBCache = database.define(
  'db_cache',
  {
    cacheId: {
      type: Sequelize.STRING,
      primaryKey: true,
    },
    cacheVersion: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      defaultValue: 0,
    },
    data: {
      type: Sequelize.JSON,
      allowNull: false,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    expires: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  },
  {
    timestamps: false,
    tableName: 'db-cache',
    freezeTableName: true,
  }
);

export default DBCache;
