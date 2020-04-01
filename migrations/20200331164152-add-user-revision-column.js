module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn(
      'auth_user',
      'revision',
      Sequelize.INTEGER
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('auth_user', 'revision');
  }
};
