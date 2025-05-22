const { promisify } = require('util');
const WebPoll = require('../models/web_poll');
const Poll = require('../models/poll');
const AuthenticationUser = require('../models/authentication_user');
const publishToSNS = require('./publishToSNS');

const getWebPollByPollId = async (pollId) => {
  try {
    const data = await WebPoll.findOne({
      where: { pollId },
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    return null;
  }
};

async function getPollByPollId(pollId) {
  const pollData = await Poll.findByPk(pollId);
  return pollData ? pollData.get({ plain: true }) : null;
}

function compare(a, b) {
  if (a.points === b.points && a.avgReactionTimeDelta < b.avgReactionTimeDelta) return -1;
  if (
    a.points < b.points ||
    (a.points === b.points && a.avgReactionTimeDelta > b.avgReactionTimeDelta)
  )
    return 1;
  return 0;
}

async function findUserByEmail(email) {
  const data = await AuthenticationUser.findOne({
    where: { email },
  });
  if (!data) {
    console.log('Unknown user', data);
    return null;
  }
  return data.get({ plain: true });
}

async function findUserByEmailAndAccount(email, accountName) {
  const data = await AuthenticationUser.findOne({
    where: {
      email,
      accountName,
    },
  });
  if (!data) {
    console.log('Unknown user', data);
    return null;
  }
  return data.get({ plain: true });
}

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toUTCString();
}

const publishToSNSPromise = promisify(publishToSNS);

module.exports = {
  getWebPollByPollId,
  getPollByPollId,
  compare,
  findUserByEmail,
  daysFromNow,
  publishToSNSPromise,
  findUserByEmailAndAccount,
};
