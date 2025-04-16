export default {
  sequelize: {
    uri: ':memory:',
    options: {
      dialect: 'sqlite',
      logging: false,
      pool: {
        max: 5,
        min: 0,
        idle: 10000
      },
      define: {
        timestamps: true,
        paranoid: true
      }
    }
  },

  // Server
  port: 9999,

  // Secrets
  secrets: {
    session: 'test-secret'
  },

  // Test specific settings
  isTest: true,

  // Mock external service credentials
  twilio: {
    accountSid: 'test-account-sid',
    authToken: 'test-auth-token',
    addressSid: 'test-address-sid'
  }
};