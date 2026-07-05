/* eslint import/no-extraneous-dependencies:0 global-require:0 */

// babel-polyfill (core-js@2 globals + regenerator-runtime) is no longer
// needed: everything it shimmed (Promise, Array/Object/String methods,
// async/await, generators, etc.) is native as of Node 18.
//
// babel-register IS still required here: this app's source ships as ES
// modules (import/export) with no separate build/transpile step, so the
// require-hook it installs is what lets Node's CommonJS loader load
// ./app and everything it requires. Verified on Node 18 that removing it
// makes require('./app') fail immediately with "SyntaxError: Cannot use
// import statement outside a module" -- this is a transform dependency,
// not a polyfill, so it stays.
require('babel-register');

// Export the application
module.exports = require('./app');
