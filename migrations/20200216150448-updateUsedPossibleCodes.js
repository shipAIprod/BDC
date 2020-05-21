'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(
      'SELECT eventCode FROM auth_user WHERE eventCode REGEXP \'^[0-9]+$\' ORDER BY eventCode', {
        type: Sequelize.QueryTypes.SELECT
      }
    )
    .then((codes) => {
      const inStr = codes.map(e => e.eventCode).join(", ");
      return queryInterface.sequelize.query(
        `UPDATE possible_event_codes SET used=1 WHERE code IN (${inStr})`, {
        type: Sequelize.QueryTypes.UPDATE
      });
    }),

  down: (queryInterface, Sequelize) => { }
};
