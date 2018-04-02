import Sequelize from 'sequelize';
import active from '../poll/active';
import getPoll from '../../controllers/poll/getPoll';
import * as UserController from '../users/users.controller';
import PresentationPageLink from '../../models/poll_presentation_link';
import { getLinkInfo } from '../../controllers/poll/presentation';
import hashGen from 'hash.js';
import model from '../../controllers/model/template';

export const getPresentationPage = (req, res) => {
  if (!req.query.id && !req.query.eId) {
    return res.status(404).end();
  }
  let model;
  if (!isNaN(Number(req.query.id))) {
    model = getPresentationPageModel(req.query.id);
    res.render(model.template, model);
  } else if (req.query.eId.length === 64) {
    getLinkInfo({
      link: req.query.eId
    }, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      model = getPresentationPageModel(data.selectedPollId, data);
      res.render(model.template, model);
    });
  } else {
    return res.status(404).end();
  }
};

const getPresentationPageModel = (initPollId, options = {}) => {
  const viewModel = model.get();
  Object.assign(viewModel, {
    options: JSON.stringify(options),
    initPollId,
    dataLinks: JSON.stringify({
      pollResults: `${viewModel.basePath}api/v1/poll/vote/percentages`,
      nextPoll: `${viewModel.basePath}presentation/poll/next`,
      previousPoll: `${viewModel.basePath}presentation/poll/prev`,
      pollData: `${viewModel.basePath}presentation/poll/data`,
      userData: `${viewModel.basePath}presentation/user/data`,
    }),
    template: 'presentation/2.0/index'
  });
  return viewModel;
};

export const authenticate = (req, res, next) => {
  console.log('authenticate', req.token, req.query.eId);
  if (!(req.token &&
        req.token.id) &&
      !(req.query.eId &&
      req.query.eId.length === 64)) {
    console.log('test', req.query.eId);
    return res.status(404).end();
  }

  if(req.query.eId) {
    // Auth by hash
    getLinkInfo({
      link: req.query.eId
    }, (err, data) => {
      if(err) {
        console.log('auth', err);
        return res.status(404).end();
      }
      req.pollId = req.query.id || data.selectedPollId;
      next();
    });
  } else if(req.token.id) {
    // Auth by userId
    req.userId = req.token.id;
    req.pollId = (!isNaN(Number(req.query.id)) && req.query.id) || null;
    next();
  } else {
    res.status(404).end();
  }
};

export const getPollData = (req, res) => {
  if(req.userId) {
    getPollDataByUserId(req.userId, req.pollId, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      res.json(data);
    });
  } else if(req.pollId) {
    getPollDataByPollId(req.pollId, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      res.json(data);
    });
  } else {
    res.status(404).end();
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
  console.log('test', pollId);
  getPoll.getPollByPollId(pollId, (err, data) => {
    if (err || !data) {
      return cb(true);
    }
    cb(null, data);
  });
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

export const getNextPollId = (req, res) => {
  const pollId = req.pollId || req.query.id;
  if(!pollId) {
    return res.status(400).end();
  }
  getPoll.getAdjacentPollByPollId(pollId, (err, nextPollId) => {
    console.log('getAdjacentPollByPollId', err, nextPollId);
    if(err || !nextPollId) {
      return res.status(404).end();
    }
    res.json({
      nextPollId
    });
  });
};

export const getPreviousPollId = (req, res) => {
  const pollId = req.pollId || req.query.id;
  if(!pollId) {
    return res.status(400).end();
  }
  getPoll.getAdjacentPollByPollId(pollId, (err, prevPollId) => {
    if(err || !prevPollId) {
      return res.status(404).end();
    }
    res.json({
      prevPollId
    });
  }, false);
};

export const savePresentationPageLink = (req, res) => {
  if (!req.body.id || isNaN(Number(req.body.id)) ||
     typeof req.body.canStartStopPolls !== 'boolean' ||
     typeof req.body.restrictToCurrentPoll !== 'boolean' ||
     !req.body.expirationDays || isNaN(Number(req.body.expirationDays))) {
    return res.status(400).json({error: 'Missing data'});
  }
  req.body.link = hashGen.sha256().update(`${req.body.id}${new Date().getTime()}`).digest('hex');

  PresentationPageLink.upsert({
    pollId: req.body.id,
    canStartStopPolls: req.body.canStartStopPolls,
    restrictToCurrentPoll: req.body.restrictToCurrentPoll,
    expirationDays: req.body.expirationDays,
    link: req.body.link,
  })
  .then((data) => {
    res.status(200).end();
  })
  .catch((err) => {
    res.status(400).end();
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

