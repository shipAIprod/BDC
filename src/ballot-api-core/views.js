const database = require('../lib/database');
const WebPoll = require('../models/web_poll');

function postPackageData(data) {
  const resp = data;
  if (resp.userId) {
    delete resp.userId;
  }
  return resp;
}

function getViewInfoByPollId(pollId, cb) {
  WebPoll.findOne({
    where: {
      pollId: +pollId,
    },
  })
    .then((data) => {
      if (!data) {
        return cb(true);
      }
      cb(false, data.get({ plain: true }));
    })
    .catch((err) => {
      cb(true);
    });
}

function getViewInfoByRequestPath(reqPath, cb) {
  WebPoll.findOne({
    where: {
      playEndpoint: reqPath,
    },
  })
    .then((data) => {
      if (!data) {
        return cb(true);
      }
      cb(false, data.get({ plain: true }));
    })
    .catch((err) => {
      cb(true);
    });
}

exports.getViewInfo = (event, context, callback) => {
  const inputs = event.query;
  let pollId = false,
    accountName = '',
    viewName = '',
    templateType = 'play';

  /**
   * Ballot-views supported routes:
   * /play/:pollId
   * /play/:accountName/:viewName
   * /play/:accountName/:viewName/:pollId
   */
  if (typeof inputs.type !== 'undefined' && inputs.type.length) {
    templateType = inputs.type;
  } else {
    return callback(null, { error: 'Missing template type' });
  }
  if (typeof inputs.pollId !== 'undefined' && !Number.isNaN(Number(inputs.pollId))) {
    pollId = inputs.pollId;
  }
  if (typeof inputs.accountName !== 'undefined' && inputs.accountName.length) {
    accountName = inputs.accountName;
  }
  if (typeof inputs.viewName !== 'undefined' && inputs.viewName.length) {
    viewName = inputs.viewName;
  }
  if (pollId) {
    // Living Link
    getViewInfoByPollId(pollId, (err, viewInfo) => {
      if (err) {
        return callback(null, { error: 'No poll found' });
      }
      callback(null, postPackageData(viewInfo));
    });
  } else if (accountName && viewName) {
    // Dynamic Link
    getViewInfoByRequestPath(`${templateType}/${accountName}/${viewName}`, (err, viewInfo) => {
      if (err) {
        return callback(null, { error: 'No poll found' });
      }
      callback(null, postPackageData(viewInfo));
    });
  } else {
    callback(null, { error: 'Missing parameters' });
  }
};
