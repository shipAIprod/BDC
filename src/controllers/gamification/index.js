import connection from '../../modules/DDBConnection';
import endpointSetting from '../../models/endpoint_setting';
import * as UserController from '../../api/users/users.controller';

const enable = (gamify, userId, cb) => {
  endpointSetting.update({
    gamify,
  }, {
    where: {
      userId,
    }
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

const activate = (canGamify, userId, cb) => {
  endpointSetting.update({
    canGamify,
  }, {
    where: {
      userId,
    }
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

const leaderboardEnable = (leaderboardEnabled, userId, cb) => {
  endpointSetting.update({
    leaderboardEnabled,
  }, {
    where: {
      userId,
    }
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

const getSettings = (userId, cb) => {
  endpointSetting.findOne({
    where: {
      userId
    }
  })
  .then((data) => {
    cb(null, data);
  })
  .catch((err) => {
    cb(err);
  });
};

const gatherVoterData = (accountName, cb) => {
  const voters = [];
  let voterPoints = [];
  let state = 'gather';
  let numVoters = 0;
  const maxQueries = {
    local: 2,
    staging: 10,
    prod: 32,
  };

  const voterPointsInfo = ({accountName, LastEvaluatedKey}) => {
    const params = {
      TableName: "voter-points",
      IndexName: "account-name-index",
      KeyConditionExpression: "accountName = :accountName",
      ProjectionExpression: "voterId, points",
      ExpressionAttributeValues: {
        ":accountName": accountName,
      }
    };
    if(LastEvaluatedKey) {
      params.ExclusiveStartKey = LastEvaluatedKey;
    }

    connection.query(params, (err, data) => {
      if(err) {
        console.log('voterPointsInfo query failed:', err);
        return;
      }
      if(!data || !data.Items) {
        state = 'ready';
        return;
      }
      voterPoints = voterPoints.concat(data.Items);

      if(data.LastEvaluatedKey) {
        voterPointsInfo({
          accountName,
          LastEvaluatedKey,
        });
      } else {
        state = 'ready';
      }
    });
  };

  const voterInfo = ({voterId, points}) => {
    const env = process.env.NODE_ENV === 'prod' ? 'dev' : process.env.NODE_ENV;

    connection.get({
      Key: {
        userId: voterId,
      },
      ProjectionExpression: "userId, #name, email, picture, provider, birthday, extras",
      ExpressionAttributeNames: {
        '#name': 'name'
      },
      TableName: `serverless-authentication-users-${env}`
    }, (err, data) => {
      if (err || !data || !data.Item) {
        voters.push({});
      } else {
        data.Item.points = points;
        if(data.Item.extras) {
          for(let prop in data.Item.extras) {
            data.Item[prop] = data.Item.extras[prop];
            if(prop === 'optIns') {
              data.Item[prop] = JSON.stringify(data.Item[prop]);
            }
          }
          delete data.Item.extras;
        }
        voters.push(data.Item);
      }
    });
  };

  const populateVoterInfo = () => {
    let populateT = setInterval(function() {
      if(state === 'gather') return;
      if(state === 'ready') {
        numVoters = voterPoints.length;
        state = 'process';
      }

      if(!voterPoints.length && voters.length === numVoters) {
        cb(voters);
        clearInterval(populateT);
        populateT = null;
      } else {
        for(var i = 0; i < maxQueries[process.env.NODE_ENV] && voterPoints.length; ++i) {
          voterInfo(voterPoints.pop());
        }
      }
    }, 1000);
  };

  voterPointsInfo({accountName});
  populateVoterInfo();
};

const getVotersInfo = (userId) => {
  UserController.userInfo(userId, (err, user) => {
    if (err || !user || !user.accountName) {
      return;
    }
    gatherVoterData(user.accountName, (data) => {
      console.log('data', data);
    });
  }, true);
};

export default {
  activate,
  enable,
  leaderboardEnable,
  getVotersInfo,
};