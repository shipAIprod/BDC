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
        max: 300,       // Maximum number of connections in pool
        min: 10,         // Minimum number of connections in pool
        idle: 10000,    // Maximum time (ms) a connection can be idle before being released
        acquire: 10000, // Maximum time (ms) to wait for a connection (fail fast under load)
        evict: 1000     // Time (ms) to check for idle connections
      }
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expires: '1d',
  },
  stripePublishableKey: 'pk_live_1ka4HVUg0OI4Ec5qb9XGviJ6',
  stripeSecretKey: 'sk_live_X59H7debpkc21anAVQqmQ7Zy',
  registrationLink: 'https://engage.digitaljoy.media/s/api/v1/registration/signup',
  passwordResetLink: 'http://engage.digitaljoy.media/password/reset/',
  passwordResetLinkChat: 'http://chat.digitaljoy.media/password/reset/',
  SENDGRID_API_KEY: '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'
};
