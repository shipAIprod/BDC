// Local specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: 'mysql://root@localhost/express_app',
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
    },
  },

  jwt: {
    secret: 'secret',
    expires: '1y',
  },
  passwordResetLink: 'http://localhost:8080/password/reset/',
};
