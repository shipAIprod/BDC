// Local specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: process.env.DATABASE_URL || 'mysql://admin:WapFC0wCETlWFJ2bDunt@engage-mysql-noprod-instance-1.c3iy0iwa6sja.us-east-2.rds.amazonaws.com/ballot_staging',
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
  SENDGRID_API_KEY: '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',
};
