// Local specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: process.env.DATABASE_URL || 'mysql://root:root@localhost:3306/ballot_local',
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
      logging: false
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expires: '1y',
  },
  registrationLink: 'http://localhost:9000/api/v1/registration/signup',
  passwordResetLink: 'http://localhost:8080/password/reset/',
  passwordResetLinkChat: 'http://localhost:8080/password/reset/',
};
