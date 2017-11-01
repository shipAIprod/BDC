/* eslint import/no-extraneous-dependencies:0 global-require:0 */

// Register the Babel require hook

require('babel-register');
require('babel-polyfill');

// Export the application

module.exports = require('./app');
