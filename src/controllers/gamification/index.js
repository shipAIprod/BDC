import connection from '../../modules/DDBConnection';
import endpointSetting from '../../models/endpoint_setting';
import * as EmailController from '../../api/email/email.controller';
import * as userLib from '../../lib/users';
import * as userInfoLib from '../../lib/userInfo';
import BallotError from '../../lib/errors/BallotError';
import * as UserHelper from '../../helpers/user';
import json2csv from 'json2csv';
const json2csvParser = json2csv.Parser;

const enable = async ({ gamify, userId }) => {
  try {
    await Promise.all([
      endpointSetting.update({
        gamify
      }, {
        where: {
          userId
        }
      }),
      userInfoLib.update({
        userId,
        gamify
      })
    ]);
  } catch (e) {
    throw new BallotError({
      id: 'GAME_ENABLE',
      message: e,
      statusCode: 500
    });
  }
};

const setCanGamify = (userId, canGamify) =>
  endpointSetting.update({
    canGamify,
  }, {
    where: {
      userId,
    }
  });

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

const leaderboardEnabled = async ({ userId, enabled }) => {
  try {
    await userInfoLib.update({
      userId,
      leaderboardEnabled: enabled
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'LEADERBOARD_ENABLED',
      statusCode: 500
    });
  }
};

const getSettings = async (userId) => {
  try {
    const settings = await endpointSetting.findOne({
      where: {
        userId
      }
    });
    const {
      gamingAuthMethods = {
        email: true,
        passwordFree: false,
        facebook: false,
        google: false,
        microsoft: false
      },
      gamingScoringAlgorithm = 'none',
      gamingPollGroups = [],
      gamingLogoUrl = '',
      gamingAdEmbed = '',
      leaderboardEnabled = false,
      numPollGroups = 0
    } = await userInfoLib.get(userId);
    settings.dataValues = {
      ...settings.dataValues,
      auth: gamingAuthMethods,
      scoring: gamingScoringAlgorithm,
      pollGroups: gamingPollGroups,
      logoUrl: gamingLogoUrl,
      hasAdEmbed: gamingAdEmbed.length > 0,
      leaderboardEnabled,
      numPollGroups
    };
    return settings;
  } catch (e) {
    throw new BallotError({
      message: e && e.message || e,
      id: 'GET_SETTINGS',
      statusCode: 500
    });
  }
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

const updateAuthenticationMethods = async ({
  userId,
  email = true,
  passwordFree = false,
  facebook = false,
  google = false,
  microsoft = false
}) => {
  try {
    await userInfoLib.update({
      userId,
      gamingAuthMethods: {
        email,
        passwordFree,
        facebook,
        google,
        microsoft
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GAME_UPDATE_AUTH_METHODS',
      statusCode: 500
    });
  }
};

const updateScoringAlgorithm = async ({ userId, algorithm = 'points' }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingScoringAlgorithm: algorithm
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_SCORING_ALGORITHM',
      message: e,
      statusCode: 500
    });
  }
};

const updateAttachedPollGroups = async ({ userId, pollGroups = [] }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingPollGroups: [...new Set(pollGroups)]
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_ATTACHED_POLL_GROUPS',
      message: e,
      statusCode: 500
    });
  }
};

const updateLogo = async ({ userId, url = '' }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingLogoUrl: url
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_LOGO',
      message: e,
      statusCode: 500
    });
  }
};

const updateAdEmbed = async ({ userId, embed = '' }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingAdEmbed: embed
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_AD_EMBED',
      message: e,
      statusCode: 500
    });
  }
};


export default {
  activate,
  enable,
  leaderboardEnabled,
  getVotersInfo,
  getSettings,
  updateAuthenticationMethods,
  updateScoringAlgorithm,
  updateAttachedPollGroups,
  updateLogo,
  updateAdEmbed,
  setCanGamify
};