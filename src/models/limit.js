import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Limit = database.define('limit', {
    name: {
      type: Sequelize.STRING,
      allowNull: false,
    }
  }, {
  timestamps: false,
});


export default Limit;
