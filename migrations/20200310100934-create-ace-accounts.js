'use strict';
const request = require('request-promise-native');

const config = {
  prod: 'https://poll.excitem.com/s/',
  staging: 'https://pollqa.excitem.com/s/',
  development: 'http://localhost:9000/'
};
let API_ROOT = config.development;

try {
  const { '--env' : env } = process.argv;
  if (env) {
    API_ROOT = config[env];
  }
  if (!API_ROOT) throw 'please provide correct environment';
} catch (error) {
  console.log("Error: ", error);
  return;
}

const addAccount = (item) =>
  request({
    method: 'POST',
    uri: `${API_ROOT}api/v1/migrate/addAccount`,
    body: {
      name: `ACE${ item + 1 }`,
      email: `ace${ item + 1 }@excitem.tv`,
      password: `ace${ item + 1 }@excitem.tv`,
      groupName: 'Ace'
    },
    json: true
  });

module.exports = {
  up: (queryInterface, Sequelize) =>
    // create 50 accounts for ACE
  [ ...Array(50).keys() ].reduce((promise, item) => {
    return promise
      .then((result) => addAccount(item).then(result => console.log(result)))
      .catch(console.error);
  }, Promise.resolve()),

  down: (queryInterface, Sequelize) => {}
};
