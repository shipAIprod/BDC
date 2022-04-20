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
    registrationLink: 'https://engagepre.digitaljoy.media/s/api/v1/registration/signup',
    passwordResetLink: 'http://engagepre.digitaljoy.media/password/reset/',
    passwordResetLinkChat: 'http://chatpre.digitaljoy.media/password/reset/'
  };
