import Redis from 'redis';
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});
import BallotError from '../../lib/errors/BallotError';

const supportedSettings = {
  darkMode: {
    type: 'boolean',
    support: null
  },
  showAudience: {
    type: 'boolean',
    support: null
  },
  chartColor: {
    type: 'string',
    support: ['default', 'orange', 'pink', 'dark-pink', 'green', 'purple']
  },
  chartType: {
    type: 'string',
    support: ['bar', 'column', 'donut']
  },
  showSettings: {
    type: 'boolean',
    support: null
  },
  showPercentages: {
    type: 'boolean',
    support: null
  },
  showInstructions: {
    type: 'boolean',
    support: null
  },
  hideResults: {
    type: 'boolean',
    support: null
  },
  barColor: {
    type: 'string',
    support: null
  },
  backgroundColor: {
    type: 'string',
    support: null
  },
  backgroundImage: {
    type: 'string',
    support: null
  },
  logo: {
    type: 'string',
    support: null
  },
  fontFamily: {
    type: 'string',
    support: null
  },
  fontColor: {
    type: 'string',
    support: null
  },
  wordCloudTheme: {
    type: 'string',
    support: ['default', 'orange', 'pink', 'dark-pink', 'green', 'purple']
  },
  qaTheme: {
    type: 'string',
    support: ['default', 'orange', 'pink', 'dark-pink', 'green', 'purple']
  },
  qaType: {
    type: 'string',
    support: ['wall', 'single', 'list']
  },
  qaFeedbackType: {
    type: 'string',
    support: ['all', 'starred']
  }
};

const supportedIdTypes = ['poll', 'user'];
const fifteenDaysInSeconds = 60*60*24*15;

export const get = ({id, idType}, cb) => {
  if (supportedIdTypes.indexOf(idType) === -1) {
    return cb(true);
  }
  cache.get(`presentationPageSettings_${idType}_${id}`, cb);
};

export const save = ({id, idType, settings: rawInput}) => {
  if (supportedIdTypes.indexOf(idType) === -1) {
    return;
  }
  try {
    const settings = {};
    for (let setting in rawInput) {
      if (!rawInput.hasOwnProperty(setting)) continue;
      if (!supportedSettings[setting] ||
        typeof rawInput[setting] !== supportedSettings[setting].type ||
        (supportedSettings[setting].support &&
          supportedSettings[setting].support.indexOf(rawInput[setting]) === -1)) {
        continue;
      }
      settings[setting] = rawInput[setting];
    }
    cache.setex(`presentationPageSettings_${idType}_${id}`, fifteenDaysInSeconds, JSON.stringify(settings));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SAVE_PAGE_SETTINGS',
      statusCode: 500
    });
  }
};
