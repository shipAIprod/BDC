'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query('ALTER TABLE websocket_connections DROP PRIMARY KEY;');

    await queryInterface.addColumn('websocket_connections', 'id', {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query('ALTER TABLE websocket_connections DROP PRIMARY KEY;');

    await queryInterface.removeColumn('websocket_connections', 'id');

    await queryInterface.sequelize.query(
      'ALTER TABLE websocket_connections ADD PRIMARY KEY (connectionId);',
    );
  },
};
