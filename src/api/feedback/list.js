import connection from '../../modules/DDBConnection';
import User from '../../models/user';
import * as getFeedback from '../../controllers/feedback/get';

export function getCount(req, res) {
  const params = {
    TableName: "feedback",
    IndexName: "userId-receivedTimeStamp-index",
    Select: "COUNT",
    KeyConditionExpression: "userId = :userId",
    ExpressionAttributeValues: {
      ":userId": +req.user.id,
    }
  };

  if (req.query.pollId && !isNaN(+req.query.pollId)) {
    params.FilterExpression = "#pollId = :pollId";
    params.ExpressionAttributeNames = {"#pollId": "pollId"};
    params.ExpressionAttributeValues[":pollId"] = +req.query.pollId;
  }

  connection.query(params, function(err, data) {
    if (err) {
      return res.status(500).json(err);
    }
    if(!data || !data.Count) {
      return res.json(0);
    }
    res.json(data.Count);
  });
}

export function getLastReceived(req, res) {
  if(req.query.pollId && !isNaN(Number(req.query.pollId))) {
    getFeedback.lastReceivedByPollId(Number(req.query.pollId), (err, feedback) => {
      if (err) {
        console.log('error when getting last received datetime by pollId', err);
        return res.status(500).json('error getting last received datetime');
      }
      res.json(feedback);
    });
  } else {
    getFeedback.lastReceivedByUserId(req.user.id, (err, feedback) => {
      if (err) {
        console.log('error when getting last received datetime by userId', err);
        return res.status(500).json('error getting last received datetime');
      }
      res.json(feedback);
    });
  }
}

export function getList(req, res) {
  let state = req.path.substring(req.path.lastIndexOf('/') + 1);
  if (['unread', 'archived', 'starred'].indexOf(state) === -1) {
    state = false;
  }

  getFeedback.list({userId: req.user.id}, (err, data) => {
    if (err) {
      console.error('error when getting list of feedback', err);
      return res.status(500).json('error when getting list of feedback');
    }
    res.json(data);
  }, {selected: state, pollId: +req.query.pollId}, req.query.refDateTime, req.query.order);
}

export const getOpenFeedback = (req, res, next) => {
  if(isNaN(Number(req.query.id))) {
    return res.status(400).end();
  }
  req.pollId = +req.query.id;
  next();
};

export const getListByPollId = (req, res) => {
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

  getFeedback.list({pollId: req.pollId}, (err, data) => {
    if (err) {
      console.error('Failed to get feedback list', err);
      return res.status(500).end();
    }
    res.json(data.reverse());
  }, selector, refDateTime, 'latest');
};

export function insertUserIds(req, res) {
  User.findAll({
    attributes: ['userId', 'phoneNumber']
  }).then(users => {
    let phoneNumberUserIdMap = {};
    users.forEach((user) => {
      if(user.phoneNumber) {
        phoneNumberUserIdMap[user.phoneNumber] = user.dataValues.userId;
      }
    });
    const getParams = {
      TableName: "feedback",
      ProjectionExpression: "feedbackId, accountId, userId",
    };
    let updateParams = {
      TableName: "feedback",
      Key: {
        "feedbackId": 0
      },
      UpdateExpression: "set userId = :userId",
      ExpressionAttributeValues: {
        ":userId": 0,
      },
      ReturnValues: "ALL_NEW"
    };

    connection.scan(getParams, function(err, data) {
      if (err || !data || !data.Items || !data.Items.length) {
        res.status(400).end();
      } else {
        data.Items.forEach(feedback => {
          if(feedback.userId || !phoneNumberUserIdMap[feedback.accountId]) return;
          updateParams.Key.feedbackId = feedback.feedbackId;
          updateParams.ExpressionAttributeValues[':userId'] = +phoneNumberUserIdMap[feedback.accountId];
          connection.update(updateParams, function(err, data) {});
        });
      }
    });
  });

}

