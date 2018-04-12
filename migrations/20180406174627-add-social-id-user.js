module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
        queryInterface.addColumn('auth_user', 'socialId', Sequelize.STRING),
        queryInterface.addColumn('auth_user', 'provider', Sequelize.STRING),
    ]);
  },
  down: function (queryInterface, Sequelize) {
    return Promise.all([
        queryInterface.removeColumn('auth_user', 'socialId'),
        queryInterface.removeColumn('auth_user', 'provider'),
    ]);
  },
};
