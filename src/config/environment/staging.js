// Staging specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: 'mysql://'+process.env.DATABASE_USER+':'+encodeURIComponent(process.env.DATABASE_PASSWORD)+'@'+process.env.DATABASE_URL+'/'+process.env.DATABASE_NAME,
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
      logging: false
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expires: '1d',
  },
  registrationLink: 'https://engageqa.digitaljoy.media/s/api/v1/registration/signup',
  passwordResetLink: 'http://engageqa.digitaljoy.media/password/reset/',
  passwordResetLinkChat: 'http://chatqa.digitaljoy.media/password/reset/',
  SENDGRID_API_KEY: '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',
};
