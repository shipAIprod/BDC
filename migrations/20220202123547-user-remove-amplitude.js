'use strict';

const csv = require('csvtojson');
const filePath = 'migrations/assets/amplitude-users.csv';
const amplitudeLogger = require('../src/api/migrate/AmplitudeLogger');

const args = process.argv;
const environment = args.indexOf('--env') !== -1 ? args[args.indexOf('--env') + 1] : 'development';


module.exports = {
  up: async (queryInterface, Sequelize) => {
    if (environment !== 'prod') {
      return Promise.resolve();
    }
    const jsonArray = await csv().fromFile(filePath);
    await Promise.all(jsonArray.map(async ({user_id: email}) => {
      const account = await queryInterface.select('', 'auth_user', {
        where: {
          email
        }
      });
      if (!account.length) {
        console.log(`setting remove_user property for - ${email}`);
        await amplitudeLogger.logEvent({
          event_type: 'remove_user',
          user_id: email,
          user_properties: {
            deleted: true
          }
        });
      }
    }));
  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
