// Staging specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: 'mysql://'+process.env.DATABASE_USER+':'+encodeURIComponent(process.env.DATABASE_PASSWORD)+'@'+process.env.DATABASE_URL+'/'+process.env.DATABASE_NAME,
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
    },
  },

  jwt: {
    secret: 'secret',
    expires: '4h',
  },
  passwordResetLink: 'http://pollqa.excitem.com/password/reset/',
  SENDGRID_API_KEY: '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',
  SENDGRID_FROM_EMAIL: 'support@excitem.tv',
  SERVERLESS_REGION: process.env.SERVERLESS_REGION
};
