import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Limit = database.define('limit', {
    name: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    displayName: {
      type: Sequelize.STRING,
    }
  }, {
  timestamps: false,
});


export default Limit;
