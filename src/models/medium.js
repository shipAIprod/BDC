import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Medium = database.define('medium', {
  name: Sequelize.STRING,
}, {
  timestamps: false
});

export default Medium;