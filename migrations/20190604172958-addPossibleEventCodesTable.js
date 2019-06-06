'use strict';

module.exports = {
  /*
   * Made this async as there are tons of rows to be added,
   * if we try to add them all at once, we'll get the
   * "Got a packet bigger than
   * 'max_allowed_packet' bytes" error
   */
  up: async function(queryInterface, Sequelize) {

    const maxRows = 65536;
    const possibilities = [];

    const bulkInsertEventCodes = async () => {
      const numDigitSeries = [4, 5, 6, 7];
      for(const numDigits of numDigitSeries) {
        const startingCode = +Array.apply(null, Array(numDigits)).map(() => 1).join('');
        const endingCode = +Array.apply(null, Array(numDigits)).map(() => 9).join('');
        for(let i = startingCode; i <= endingCode; ++i) {
          ((i + '').indexOf('0') === -1) && possibilities.push({
            code: i
          });
          if(possibilities.length === maxRows) {
            await addEventCodes(possibilities.splice(0, possibilities.length));
          }
        }
      }
    };

    const addEventCodes = async (possibilities) =>
      queryInterface.bulkInsert('possible_event_codes',
        possibilities
      );

    await queryInterface.createTable('possible_event_codes', {
      code: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        allowNull: false
      }
    });

    await bulkInsertEventCodes();
  },
  down: function (queryInterface, Sequelize) {
    return queryInterface.dropTable('possible_event_codes');
  }
};