// Staging specific configuration
// ==================================
module.exports = {
  sequelize: {
    uri: 'mysql://'+process.env.DATABASE_USER+':'+encodeURIComponent(process.env.DATABASE_PASSWORD)+'@'+process.env.DATABASE_URL+'/'+process.env.DATABASE_NAME,
    options: {
      dialect: 'mysql',
      //storage: './dev.db',
      logging: false,
      pool: {
        max: 30,       // Maximum number of connections in pool
        min: 10,         // Minimum number of connections in pool
        idle: 10000,    // Maximum time (ms) a connection can be idle before being released
        acquire: 60000, // Maximum time (ms) to wait for a connection
        evict: 1000     // Time (ms) to check for idle connections
      }
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expires: '1d',
  },
  registrationLink: 'https://engageqa.digitaljoy.media/s/api/v1/registration/signup',
  passwordResetLink: 'http://engageqa.digitaljoy.media/password/reset/',
  passwordResetLinkChat: 'http://chatqa.digitaljoy.media/password/reset/'
};
