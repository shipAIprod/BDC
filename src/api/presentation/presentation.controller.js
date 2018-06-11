import Sequelize from 'sequelize';
import active from '../poll/active';
import getPoll from '../../controllers/poll/getPoll';
import stopPoll from '../../controllers/poll/stop';
import * as UserController from '../users/users.controller';
import PresentationPageLink from '../../models/poll_presentation_link';
import { getLinkInfo, upsertPresentationPageLink } from '../../controllers/poll/presentation';
import hashGen from 'hash.js';
import model from '../../controllers/model/template';
import * as feedback from '../../controllers/feedback/get';
import Redis from 'redis';

const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

const fifteenDaysInSeconds = 60*60*24*15;

export const getPresentationPage = (req, res) => {
  if (!req.query.id && !req.query.eId) {
    return res.status(404).end();
  }
  if (!isNaN(Number(req.query.id))) {
    req.model = getPresentationPageModel(req.query.id, {
      canStartStopPolls: true
    });
    res.render(req.model.template, req.model);
  } else if (req.query.eId.length === 64) {
    getLinkInfo({
      link: req.query.eId
    }, (err, data) => {
      req.model = getPresentationPageModel(data && data.selectedPollId, data);
      if(err) {
        req.model.template = 'presentation/2.0/expired';
      }
      res.render(req.model.template, req.model);
    });
  } else {
    return res.status(404).end();
  }
};

export const getPresentationPageSettings = (req, res) => {
  if(!req.pollId) {
    return res.status(400).end();
  }
  cache.get(`presentationPageSettings_${req.pollId}`, function(err, data) {
    if(err || !data) {
      return res.status(404).end();
    }
    res.json(data);
  });
};

export const updatePresentationPageSettings = (req, res) => {
  if(!req.body.settings || !req.pollId) {
    return res.status(400).end();
  }
//   req.body.settings = JSON.parse(req.body.settings);
  const supportedChartColors = ['default', 'blue', 'gold', 'bw'];
  const supportedChartTypes = ['bar', 'column', 'pie'];
  const supportedWordCloudColors = ['bluetheme', 'goldtheme', 'greentheme', 'bwtheme'];
  const supportedQaTypes = ['all', 'currated'];
  const supportedPresentationStyles = ['list', 'wall', 'single'];
  const supportedQAColors = ['default', 'blue', 'gold', 'bw', 'green'];

  const settings = {};
  for(let setting in req.body.settings) {
    if(setting === 'darkMode' &&
       typeof req.body.settings[setting] === 'boolean') {
      settings[setting] = req.body.settings[setting];
    } else if(setting === 'chartColor' &&
      typeof req.body.settings[setting] === 'string' &&
      supportedChartColors.indexOf(req.body.settings[setting]) !== -1) {
      settings[setting] = req.body.settings[setting];
    } else if(setting === 'chartType' &&
      typeof req.body.settings[setting] === 'string' &&
      supportedChartTypes.indexOf(req.body.settings[setting]) !== -1) {
      settings[setting] = req.body.settings[setting];
    } else if(setting === 'showInstructions' &&
       typeof req.body.settings[setting] === 'boolean') {
      settings[setting] = req.body.settings[setting];
    } else if(setting === 'wordCloudTheme' &&
      typeof req.body.settings[setting] === 'string' &&
      supportedWordCloudColors.indexOf(req.body.settings[setting]) !== -1) {
      settings[setting] = req.body.settings[setting];
    } else if (
      setting === 'qaType' &&
      typeof req.body.settings[setting] === 'string' &&
      supportedQaTypes.includes(req.body.settings[setting])
    ) {
      settings[setting] = req.body.settings[setting];
    } else if (
      setting === 'presentationStyle' &&
      typeof req.body.settings[setting] === 'string' &&
      supportedPresentationStyles.includes(req.body.settings[setting])
    ) {
      settings[setting] = req.body.settings[setting];
    } else if (
      setting === 'autostart' &&
      typeof req.body.settings[setting] === 'boolean'
    ) {
      settings[setting] = req.body.settings[setting];
    } else if (
      setting === 'qaColor' &&
      typeof req.body.settings[setting] === 'string' &&
      supportedQAColors.includes(req.body.settings[setting])
    ) {
      settings[setting] = req.body.settings[setting];
    }
  }

  cache.setex('presentationPageSettings_' + req.pollId, fifteenDaysInSeconds, JSON.stringify(settings));
  res.status(200).end();
};

export const presentationPageOldRoute = (req, res) => {
  let url = '../poll?';
  if(!req.params.id) {
    return res.status(404).end();
  }
  if(!isNaN(Number(req.params.id))) {
    url += `id=${req.params.id}`;
  } else if(req.params.id.length === 64) {
    url += `eId=${req.params.id}`;
  } else {
    return res.status(404).end();
  }
  return res.redirect(301, url);
};

const getPresentationPageModel = (initPollId, options = {}) => {
  const viewModel = model.get();
  Object.assign(viewModel, {
    options: JSON.stringify(options),
    initPollId,
    presentationPageURLs: JSON.stringify({
      pollResults: `${viewModel.basePath}api/v1/poll/vote/percentages`,
      nextPoll: `${viewModel.basePath}presentation/poll/next`,
      previousPoll: `${viewModel.basePath}presentation/poll/prev`,
      startPoll: `${viewModel.basePath}presentation/poll/start`,
      stopPoll: `${viewModel.basePath}presentation/poll/stop`,
      pollData: `${viewModel.basePath}presentation/poll/data`,
      feedback: `${viewModel.basePath}presentation/poll/feedback`,
      userData: `${viewModel.basePath}presentation/user/data`,
      userLogo: `${viewModel.basePath}presentation/user/logo`,
      uploadImageLink: `${viewModel.basePath}api/v1/poll/uploadToServer`,
      pageSettings: `${viewModel.basePath}presentation/poll/page/settings`,
      editPoll: `${process.env.SERVER_ORIGIN}/poll/edit/`,
      resetPoll: `${viewModel.basePath}api/v1/poll/reset`,
      createPoll: `${process.env.SERVER_ORIGIN}/poll/create`,
    }),
    template: 'presentation/2.0/index'
  });
  return viewModel;
};

export const authenticate = (req, res, next) => {
  if (!(req.token &&
        req.token.id) &&
      !(req.query.eId &&
      req.query.eId.length === 64)) {
    return res.status(404).end();
  }

  if(req.query.eId) {
    // Auth by hash
    getLinkInfo({
      link: req.query.eId
    }, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      req.pollId = (!isNaN(Number(req.query.id)) && +req.query.id) || +data.selectedPollId;
      next();
    });
  } else if(req.token.id) {
    // Auth by userId
    req.userId = req.token.id;
    req.pollId = (!isNaN(Number(req.query.id)) && +req.query.id) || null;
    next();
  } else {
    res.status(404).end();
  }
};

export const getPollData = (req, res) => {
  if(!req.pollId) {
    return res.status(404).end();
  }

  if(req.userId) {
    getPollDataByUserId(req.userId, req.pollId, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      res.json(data);
    });
  } else {
    getPollDataByPollId(req.pollId, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      res.json(data);
    });
  }
};

const getPollDataByUserId = (userId, pollId, cb) => {
  if(!pollId) {
    getPoll.getActiveInfoByUserId(userId, (err, data) => {
      if(err || !data.polls.length || !data.polls[0].id) {
        return cb(true);
      }
      getPollDataByPollId(data.polls[0].id, (err, data) => {
        if(err || !data) {
          return cb(true);
        }
        cb(null, data);
      });
    });
  } else {
    getPoll.havePollAccess(pollId, userId, (err, data) => {
      if(err || !data) {
        return cb(true);
      }
      getPollDataByPollId(pollId, (err, data) => {
        if(err || !data) {
          return cb(true);
        }
        cb(null, data);
      });
    });
  }
};

const getPollDataByPollId = (pollId, cb) => {
  getPoll.getPollByPollId(pollId, (err, data) => {
    if (err || !data) {
      return cb(true);
    }
    cb(null, data);
  });
};

// This is a hack middleware until BAL-1401 is completed
export const getUserId = (req, res, next) => {
  if(!req.pollId) {
    return res.status(404).end();
  }
  if(req.userId) {
    req.user = {
      id: +req.userId
    };
    req.body.pollId = req.pollId;
    next();
  } else {
    UserController.getUserByPollId(req.pollId, (user) => {
      if(!user) {
        return res.status(404).end();
      }
      req.user = {
        id: +user.userId
      };
      req.body.pollId = req.pollId;
      next();
    }, true);
  }
};

export const getUserData = (req, res) => {
  if(req.userId) {
    UserController.getBasicUserInfoByUserId(req.userId, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      res.json(data);
    });
  } else if(req.pollId) {
    UserController.getUserByPollId(req.pollId, (user) => {
      if(!user) {
        return res.status(404).end();
      }
      res.json(user);
    });
  } else {
    res.status(404).end();
  }
};

export const assignUserLogo = (req, res) => {
  if(!req.body.logo) {
    return res.status(400).end();
  }
  UserController.setUserLogo(req.body.logo, req.user.id, (err) => {
    if(err) {
      return res.status(400).end();
    }
    res.status(200).end();
  });
};

export const getNextPollId = (req, res) => {
  if(!req.pollId) {
    return res.status(400).end();
  }
  getPoll.getAdjacentPollByPollId(req.pollId, (err, nextPollId) => {
    if(err || !nextPollId) {
      return res.status(404).end();
    }
    res.json({
      nextPollId
    });
  });
};

export const getPreviousPollId = (req, res) => {
  if(!req.pollId) {
    return res.status(400).end();
  }
  getPoll.getAdjacentPollByPollId(req.pollId, (err, prevPollId) => {
    if(err || !prevPollId) {
      return res.status(404).end();
    }
    res.json({
      prevPollId
    });
  }, false);
};

export const getFeedback = (req, res) => {
  const states = ['all', 'unread', 'starred', 'archived'];
  if(!req.pollId ||
     !req.query.state ||
     states.indexOf(req.query.state) === -1) {
    return res.status(400).end();
  }

  const selector = {};
  const refDateTime = req.query.refDateTime || 0;
  if(req.query.state !== 'all') {
    selector.selected = req.query.state;
  }

  feedback.list({pollId: req.pollId}, (err, data) => {
    if (err) {
      console.error('Failed to get feedback list', err);
      return res.status(500).end();
    }
    res.json(data);
  }, selector, refDateTime, 'latest');
};

export const savePresentationPageLink = (req, res) => {
  if (!req.body.id || isNaN(Number(req.body.id)) ||
     typeof req.body.canStartStopPolls !== 'boolean' ||
     typeof req.body.restrictToCurrentPoll !== 'boolean' ||
     !req.body.expirationDays || isNaN(Number(req.body.expirationDays))) {
    return res.status(400).json({error: 'Missing data'});
  }
  req.body.link = hashGen.sha256().update(`${req.body.id}${new Date().getTime()}`).digest('hex');

  upsertPresentationPageLink(req.body, (err) => {
    let status = 200;
    if(err) {
      status = 400;
    }
    res.status(status).end();
  });
};

export const getPresentationPageLink = (req, res) => {
  if (!req.query.id || isNaN(Number(req.query.id))) {
    return res.status(400).json({error: 'Missing poll id'});
  }
  getLinkInfo({
    pollId: req.query.id
  }, (err, data) => {
    if(err) {
      return res.json({});
    }
    res.json(data);
  });
};

