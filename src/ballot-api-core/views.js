const DDBCxn = require('./lib/ddb');

function postPackageData(data) {
  const resp = data;
  if (resp.userId) {
    delete resp.userId;
  }
  return resp;
}

function getViewInfoByPollId(pollId, cb) {
  const params = {
    TableName: 'web-poll',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': +pollId
    },
  };

  DDBCxn.query(params, function(err, data) {
    if (err || !data || !data.Items || !data.Items.length) {
      return cb(true);
    }
    cb(false, data.Items[0]);
  });
}

function getViewInfoByRequestPath(reqPath, cb) {
  const params = {
    TableName: 'web-poll',
    KeyConditionExpression: 'playEndpoint = :playEndpoint',
    IndexName: 'play-endpoint',
    ExpressionAttributeValues: {
      ':playEndpoint': reqPath
    },
  };

  DDBCxn.query(params, function(err, data) {
    if (err || !data || !data.Items || !data.Items.length) {
      return cb(true);
    }
    cb(false, data.Items[0]);
  });
}

exports.getViewInfo = (event, context, callback) => {
  const inputs = event.query;
  let   pollId = false,
        accountName = '',
        viewName = '',
        templateType = 'play';

    /**
     * Ballot-views supported routes:
     * /play/:pollId
     * /play/:accountName/:viewName
     * /play/:accountName/:viewName/:pollId
     */
    if (typeof inputs.type !== 'undefined' &&
      inputs.type.length) {
      templateType = inputs.type;
    } else {
      return callback(null, {error: 'Missing template type'});
    }
    if (typeof inputs.pollId !== 'undefined' &&
        !Number.isNaN(Number(inputs.pollId))) {
        pollId = inputs.pollId;
    }
    if (typeof inputs.accountName !== 'undefined' &&
        inputs.accountName.length) {
        accountName = inputs.accountName;
    }
    if (typeof inputs.viewName !== 'undefined' &&
        inputs.viewName.length) {
        viewName = inputs.viewName;
    }
    if (pollId) {
        // Living Link
        getViewInfoByPollId(pollId, (err, viewInfo) => {
          if (err) {
            return callback(null, {error: 'No poll found'});
          }
          callback(null, postPackageData(viewInfo));
        });
    } else if (accountName && viewName) {
        // Dynamic Link
        getViewInfoByRequestPath(`${templateType}/${accountName}/${viewName}`, (err, viewInfo) => {
          if (err) {
            return callback(null, {error: 'No poll found'});
          }
          callback(null, postPackageData(viewInfo));
        });
    } else {
      callback(null, {error: 'Missing parameters'});
    }
};