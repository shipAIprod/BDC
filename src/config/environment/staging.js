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
};

'mysql://'+process.env.DATABASE_USER+':'+process.env.DATABASE_PASSWORD+'@'+process.env.DATABASE_URL+'/'+process.env.DATABASE_NAME,
excitem excitem:3306