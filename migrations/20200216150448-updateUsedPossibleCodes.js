'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(
      'SELECT eventCode FROM auth_user WHERE eventCode REGEXP \'^[0-9]+$\' ORDER BY eventCode', {
        type: Sequelize.QueryTypes.SELECT
      }
    )
    .then((codes) => {
      const promises = codes.map((data) =>
        queryInterface.sequelize.query(
          `UPDATE possible_event_codes SET used=1 WHERE code = ${data.eventCode}`, {
          type: Sequelize.QueryTypes.UPDATE
        })
      );
      return Promise.all(promises);
    }),

  down: (queryInterface, Sequelize) => { }
};
