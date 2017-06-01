// Development specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: 'mysql://root:admin@localhost/express_app',
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
    },
  },

  jwt: {
    secret: 'secret',
    expires: '1y',
  },
};
