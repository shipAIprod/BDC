const Amplitude = require('@amplitude/node');
const config = require('../../../config/config.json');

const args = process.argv;
const environment = args.indexOf('--env') !== -1 ? args[args.indexOf('--env') + 1] : 'development';

const {
  AMPLITUDE_API_KEY
} = config[environment];

const amplitude = Amplitude.init(AMPLITUDE_API_KEY);

module.exports = amplitude;
