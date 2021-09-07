import connection from '../../modules/DDBConnection';
import endpointSetting from '../../models/endpoint_setting';
import * as EmailController from '../../api/email/email.controller';
import * as userLib from '../../lib/users';
import BallotError from '../../lib/errors/BallotError';
import * as UserHelper from '../../helpers/user';
import json2csv from 'json2csv';
const json2csvParser = json2csv.Parser;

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

const getSettings = (userId) =>
  endpointSetting
    .findOne({
      where: {
        userId
      }
    })
    .catch((err) => {
      throw new BallotError({
        message: err.message,
        id: 'GET_SETTINGS',
        statusCode: 500
      });
    });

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
      TableName: 'voter-points',
      IndexName: 'account-name-index',
      KeyConditionExpression: 'accountName = :accountName',
      ProjectionExpression: 'voterId, points',
      ExpressionAttributeValues: {
        ':accountName': accountName,
      }
    };
    if (LastEvaluatedKey) {
      params.ExclusiveStartKey = LastEvaluatedKey;
    }

    connection.query(params, (err, data) => {
      if (err) {
        console.log('voterPointsInfo query failed:', err);
        return;
      }
      if (!data || !data.Items) {
        state = 'ready';
        return;
      }
      voterPoints = voterPoints.concat(data.Items);

      if (data.LastEvaluatedKey) {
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
      ProjectionExpression: 'userId, #name, email, picture, provider, birthday, extras',
      ExpressionAttributeNames: {
        '#name': 'name'
      },
      TableName: `serverless-authentication-users-${env}`
    }, (err, data) => {
      if (err || !data || !data.Item) {
        voters.push({});
      } else {
        data.Item.points = points;
        if (data.Item.extras) {
          for (let prop in data.Item.extras) {
            data.Item[prop] = data.Item.extras[prop];
          }
          delete data.Item.extras;
        }
        voters.push(data.Item);
      }
    });
  };

  const populateVoterInfo = () => {
    let populateT = setInterval(function() {
      if (state === 'gather') return;
      if (state === 'ready') {
        numVoters = voterPoints.length;
        state = 'process';
      }

      if (!voterPoints.length && voters.length === numVoters) {
        cb(voters);
        clearInterval(populateT);
        populateT = null;
      } else {
        for (var i = 0; i < maxQueries[process.env.NODE_ENV] && voterPoints.length; ++i) {
          voterInfo(voterPoints.pop());
        }
      }
    }, 1000);
  };

  voterPointsInfo({accountName});
  populateVoterInfo();
};

const getVotersInfo = async (userId) => {
  let user = await userLib.getOne(userId);
  if (!user || !user.accountName) {
    return;
  }

  UserHelper.censorUserData(user.dataValues, true);
  user = user.toJSON();

  gatherVoterData(user.accountName, async (data) => { // @todo: replace to async
    const fields = ['email', 'name', 'userId', 'birthday', 'points', 'zipCode', 'optIns', 'phoneNumber'];
    const parser = new json2csvParser({ fields });
    const csv = parser.parse(data);
    const response = await EmailController.sendEmail({
      subject: `Voter Data for account: ${user.accountName}`,
      body: 'Herein lies, a trust. Keep the trust. Do not, lose the trust.',
      email: process.env.engSupportMail,
      attachment: {
        data: csv,
        type: 'text/csv',
      }
    });
    console.log('Voter data email:', response);
  });
};

export default {
  activate,
  enable,
  leaderboardEnable,
  getVotersInfo,
  getSettings
};