// Preprod specific configuration
// ==================================
module.exports = {
    stripePublishableKey: 'pk_test_51Sef6vQYxaFW6OaLUk5obTZ2KB7zHazrFNE7ynS6piAgM40QE02NGgFwMnwTqMR55tqaJ2ZylHfcMd4Ty7nSv8Ym00OyYgg20T',
    stripeSecretKey: 'sk_test_51Sef6vQYxaFW6OaLJvdNCIZciwoo2TtqahsWzvetwxbR71sTP9Fm8hxPg3kcgUZshQuJwYbunhebdUVguuN77rgy00zSLLPqTN',
    sequelize: {
      uri: 'mysql://'+process.env.DATABASE_USER+':'+encodeURIComponent(process.env.DATABASE_PASSWORD)+'@'+process.env.DATABASE_URL+'/'+process.env.DATABASE_NAME,
      options: {
        dialect: 'mysql',
        //storage: './dev.db',
        logging: false,
        pool: {
          max: 280,       // Maximum number of connections in pool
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
    registrationLink: 'https://engagepre.digitaljoy.media/s/api/v1/registration/signup',
    passwordResetLink: 'http://engagepre.digitaljoy.media/password/reset/',
    passwordResetLinkChat: 'http://chatpre.digitaljoy.media/password/reset/',
    SENDGRID_API_KEY: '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',
};
