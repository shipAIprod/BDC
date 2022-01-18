// Local specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: 'mysql://root@localhost/ballot_t',
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
      logging: false
    },
  },

  jwt: {
    secret: 'secret',
    expires: '1y',
  },
  registrationLink: 'http://localhost:9000/api/v1/registration/signup',
  passwordResetLink: 'http://localhost:8080/password/reset/',
  passwordResetLinkChat: 'http://localhost:8080/password/reset/',
};
