import Sequelize from 'sequelize';
import database from '../lib/database.js';

const IvrPrompt = database.define('ivr_prompt', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  phoneNumber: Sequelize.BIGINT,
  alreadyVoted: Sequelize.STRING,
  callback: Sequelize.BOOLEAN,
  invalid: Sequelize.STRING,
  language: Sequelize.BOOLEAN,
  noActive: Sequelize.STRING,
  prevent: Sequelize.BOOLEAN,
  thankYou: Sequelize.STRING,
  welcome: Sequelize.STRING,
});

export default IvrPrompt;
