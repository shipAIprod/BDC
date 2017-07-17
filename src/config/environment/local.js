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
  twilioSID: 'AC5a150dbb030c2d146da4836404399fce',
  twilioToken: 'd3da24755a5d0820cc7fce5f64eb641c',
  stripeSecretKey: 'sk_test_GbCK3jYIUQe5uAXZBhdeOarW',
  passwordResetLink: 'http://localhost:8080/password/reset/',
  SENDGRID_API_KEY: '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',
  SENDGRID_FROM_EMAIL: 'support@excitem.tv',
  SERVERLESS_REGION: 'us-east-1',
};
