import Sequelize from 'sequelize';
import config from '../config/environment';

/** @type {import('sequelize').Sequelize} */
const sequelize = new Sequelize(
  config.sequelize.uri,
  config.sequelize.options
);

export default sequelize;
