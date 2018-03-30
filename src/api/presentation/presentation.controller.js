import Sequelize from 'sequelize';
import active from '../poll/active';
import getPoll from '../../controllers/poll/getPoll';
import getUserByPollId from '../users/users.controller';
import PresentationPageLink from '../../models/poll_presentation_link';
import * as UserHelper from '../../helpers/user';
import { getLinkInfo } from '../../controllers/poll/presentation';
import hashGen from 'hash.js';

const presentationPageRoot = 'presentation/poll/';

const getPresentationPageByPollId = (pollId, res, options = {}) => {
  res.render('presentation/2.0/index', {
    basePath: process.env.API_ROOT,
    options: JSON.stringify(options),
  });
};

export const authenticate = (req, res) => {
  if (!req.token ||
      !req.token.id ||
      !req.params.id ||
      req.params.id.length !== 64) {
    return res.status(404).end();
  }

  if(req.params.id && req.params.id.length === 64) {
    // Auth by hash
    getLinkInfo({
      link: req.params.id
    }, (err, data) => {
      if(err) {
        return res.status(404).end();
      }
      //
    });
  } else {
    // Auth by userId
  }
};

export const getPollData = (req, res) => {
  getPoll.getCurrentPrevNextPolls(req.params.id, (data) => {
    if (!data) {
      return res.status(404).end();
    }
    pollInfo = data;

  });
};

export const getUserData = (req, res) => {
  getUserByPollId(pollId, (user) => {
    //
  });
  // phoneNumber, accountName, logo
  //user: JSON.stringify(UserHelper.normalizeUserData(user)),
};

const getPresentationPageByLink = (link, res) => {
  getLinkInfo({
    link
  }, (err, data) => {
    if(err) {
      return res.status(404).end();
    }
    getPresentationPageByPollId(data.selectedPollId, res, data);
  });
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
    console.log('data', data);
    res.status(200).end();
  })
  .catch((err) => {
    res.status(400).end();
  });
};

export const getPresentationPageLink = (req, res) => {
  if (!req.params.id || isNaN(Number(req.params.id))) {
    return res.status(400).json({error: 'Missing poll id'});
  }
  getLinkInfo({
    pollId: req.params.id
  }, (err, data) => {
    if(err) {
      return res.json({});
    }
    res.json(data);
  });
};

export const getPresentationPage = (req, res) => {
  if (!req.params.id) {
    return res.status(404).end();
  }
  const uri = {};
  if (!isNaN(Number(req.params.id))) {
    return getPresentationPageByPollId(req.params.id, res);
  } else if (req.params.id.length === 64) {
    return getPresentationPageByLink(req.params.id, res);
  }
  return res.status(404).end();
};

