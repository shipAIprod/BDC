import Redis from 'redis';
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

const supportedSettings = {
  'darkMode': {
    type: 'boolean',
    support: null
  },
  'chartColor': {
    type: 'string',
    support: ['default', 'blue', 'gold', 'bw']
  },
  'chartType': {
    type: 'string',
    support: ['bar', 'column', 'pie']
  },
  'showInstructions': {
    type: 'boolean',
    support: null
  },
  'wordCloudTheme': {
    type: 'string',
    support: ['bluetheme', 'goldtheme', 'greentheme', 'bwtheme']
  },
  'qaTheme': {
    type: 'string',
    support: ['default', 'bluetheme', 'goldtheme', 'greentheme', 'bwtheme']
  },
  'qaType': {
    type: 'string',
    support: ['wall', 'single', 'list']
  },
  'qaFeedbackType': {
    type: 'string',
    support: ['all', 'starred']
  },
};

const fifteenDaysInSeconds = 60*60*24*15;

export const get = (pollId, cb) => {
  cache.get(`presentationPageSettings_${pollId}`, cb);
};

export const save = (pollId, rawInput) => {
  const settings = {};
  for(let setting in rawInput) {
    if(!rawInput.hasOwnProperty(setting)) continue;
    if(!supportedSettings[setting] ||
       typeof rawInput[setting] !== supportedSettings[setting].type ||
       (supportedSettings[setting].support &&
        supportedSettings[setting].support.indexOf(rawInput[setting]) === -1)) {
      continue;
    }
    settings[setting] = rawInput[setting];
  }
  cache.setex('presentationPageSettings_' + pollId, fifteenDaysInSeconds, JSON.stringify(settings));
};