import Sequelize from 'sequelize';
import active from '../poll/active';
import getPoll from '../../controllers/poll/getPoll';
import getUserByPollId from '../users/users.controller';
import PresentationPageLink from '../../models/poll_presentation_link';
import { isActive } from '../../controllers/poll/presentation';
import hashGen from 'hash.js';

const presentationPageRoot = 'presentation/poll/';

const normalizeUserData = (user) => {
  const userData = user;
  delete userData.dataValues.password;
  delete userData.dataValues.salt;
  return userData;
};

const normalizeLinkData = (link) => {
  const linkData = link;
  linkData.selectedPollId = link.pollId;
  linkData.hash = link.link;
  linkData.link = process.env.API_ROOT + presentationPageRoot + link.link;
  delete linkData.pollId;
  delete linkData.createdAt;
  delete linkData.updatedAt;
  delete linkData.deletedAt;
  delete linkData.id;
  return linkData;
};

const getPresentationPageByPollId = (pollId, res, options = {}) => {
  let pollInfo;

  console.log('linkData', options);
  getPoll.getCurrentPrevNextPolls(pollId, (data) => {
    if (!data) {
      return res.status(404).end();
    }
    pollInfo = data;
    getUserByPollId(pollId, (user) => {
      res.render('presentation', {
        pollInfo: JSON.stringify(pollInfo),
        user: JSON.stringify(normalizeUserData(user)),
        basePath: process.env.API_ROOT,
        options: JSON.stringify(options),
      });
    });
  });
};

const getPresentationPageByLink = (link, res) => {
  PresentationPageLink.findOne({
    where: {
      link,
    },
  })
  .then((linkData) => {
    linkData = linkData.dataValues;
    return isActive(linkData, (err) => {
      if(err) {
        return res.status(404).end();
      }
      return getPresentationPageByPollId(linkData.pollId, res, normalizeLinkData(linkData));
    });
  })
  .catch(err => res.status(404).end());
};

export const savePresentationPageLink = (req, res) => {
  if (!req.body.id || isNaN(Number(req.body.id)) ||
     typeof req.body.canStartStopPolls !== 'boolean' ||
     typeof req.body.restrictToCurrentPoll !== 'boolean' ||
     !req.body.expirationDays || isNaN(Number(req.body.expirationDays))) {
    return res.status(400).json({error: 'Missing data'});
  }
  req.body.link = hashGen.sha256().update(`${req.body.id}${new Date().getTime()}`).digest('hex');

  PresentationPageLink
  .upsert({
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
  PresentationPageLink.findOne({
    where: {
      pollId: req.params.id,
    },
  })
  .then((data) => {
    res.json(normalizeLinkData(data));
  })
  .catch((err) => {
    res.json({});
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

