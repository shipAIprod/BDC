import connection from '../../modules/DDBConnection';
import endpointSetting from '../../models/endpoint_setting';
import * as EmailController from '../../api/email/email.controller';
import * as userLib from '../../lib/users';
import * as userInfoLib from '../../lib/userInfo';
import BallotError from '../../lib/errors/BallotError';
import * as UserHelper from '../../helpers/user';
import json2csv from 'json2csv';
import VoterPoint from '../../models/voter_point';
import AuthenticationUser from '../../models/authentication_user';
import { Op } from 'sequelize';
const json2csvParser = json2csv.Parser;

const enable = async ({ gamify, userId }) => {
  try {
    await Promise.all([
      endpointSetting.update(
        {
          gamify,
        },
        {
          where: {
            userId,
          },
        }
      ),
      userInfoLib.update({
        userId,
        gamify,
      }),
    ]);
  } catch (e) {
    throw new BallotError({
      id: 'GAME_ENABLE',
      message: e,
      statusCode: 500,
    });
  }
};

const setCanGamify = (userId, canGamify) =>
  endpointSetting.update({ canGamify }, { where: { userId } });

const activate = (canGamify, userId, cb) => {
  endpointSetting
    .update(
      {
        canGamify,
      },
      {
        where: {
          userId,
        },
      }
    )
    .then(() => {
      cb(null);
    })
    .catch((err) => {
      cb(err);
    });
};

const getSettings = async (userId) => {
  try {
    const settings = await endpointSetting.findOne({
      where: {
        userId,
      },
    });
    const {
      gamingPollGroups = [],
      gamingLogoUrl = '',
      gamingAdEmbed = '',
      numPollGroups = 0,
    } = await userInfoLib.get(userId);
    settings.dataValues = {
      ...settings.dataValues,
      pollGroups: gamingPollGroups || [],
      logoUrl: gamingLogoUrl,
      hasAdEmbed: gamingAdEmbed.length > 0,
      numPollGroups,
    };
    return settings;
  } catch (e) {
    throw new BallotError({
      message: (e && e.message) || e,
      id: 'GET_SETTINGS',
      statusCode: 500,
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

  const voterPointsInfo = async ({ accountName, LastEvaluatedKey }) => {
    try {
      const limit = maxQueries[process.env.NODE_ENV];
      const offset = LastEvaluatedKey ? parseInt(LastEvaluatedKey) : 0;

      const points = await VoterPoint.findAll({
        where: { accountName },
        attributes: ['voterId', 'points'],
        limit,
        offset,
        order: [['id', 'ASC']],
      });

      if (!points || points.length === 0) {
        state = 'ready';
        return;
      }

      voterPoints = voterPoints.concat(
        points.map((p) => p.get({ plain: true }))
      );

      if (points.length === limit) {
        // If we got a full page, there might be more
        voterPointsInfo({
          accountName,
          LastEvaluatedKey: (offset + limit).toString(),
        });
      } else {
        state = 'ready';
      }
    } catch (err) {
      console.log('voterPointsInfo query failed:', err);
      state = 'ready';
    }
  };

  const voterInfo = async ({ voterId, points }) => {
    try {
      const user = await AuthenticationUser.findOne({
        where: { userId: voterId },
        attributes: [
          'userId',
          'name',
          'email',
          'picture',
          'provider',
          'birthday',
          'extras',
        ],
      });

      if (!user) {
        voters.push({});
      } else {
        const userData = user.get({ plain: true });
        userData.points = points;
        if (userData.extras) {
          for (let prop in userData.extras) {
            userData[prop] = userData.extras[prop];
          }
          delete userData.extras;
        }
        voters.push(userData);
      }
    } catch (err) {
      console.log('voterInfo query failed:', err);
      voters.push({});
    }
  };

  const populateVoterInfo = () => {
    let populateT = setInterval(async function () {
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
        const batch = voterPoints.splice(0, maxQueries[process.env.NODE_ENV]);
        await Promise.all(batch.map(voterInfo));
      }
    }, 1000);
  };

  voterPointsInfo({ accountName });
  populateVoterInfo();
};

const getVotersInfo = async (userId) => {
  let user = await userLib.getOne(userId);
  if (!user || !user.accountName) {
    return;
  }

  UserHelper.censorUserData(user.dataValues, true);
  user = user.toJSON();

  gatherVoterData(user.accountName, async (data) => {
    // @todo: replace to async
    const fields = [
      'email',
      'name',
      'userId',
      'birthday',
      'points',
      'zipCode',
      'optIns',
      'phoneNumber',
    ];
    const parser = new json2csvParser({ fields });
    const csv = parser.parse(data);
    const response = await EmailController.sendEmail({
      subject: `Voter Data for account: ${user.accountName}`,
      body: 'Herein lies, a trust. Keep the trust. Do not, lose the trust.',
      email: process.env.engSupportMail,
      attachment: {
        data: csv,
        type: 'text/csv',
      },
    });
    console.log('Voter data email:', response);
  });
};

const updateScoringAlgorithm = async ({ userId, algorithm = 'points' }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingScoringAlgorithm: algorithm,
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_SCORING_ALGORITHM',
      message: e,
      statusCode: 500,
    });
  }
};

const updateAttachedPollGroups = async ({ userId, pollGroups = [] }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingPollGroups: [...new Set(pollGroups)],
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_ATTACHED_POLL_GROUPS',
      message: e,
      statusCode: 500,
    });
  }
};

const updateLogo = async ({ userId, url = '' }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingLogoUrl: url,
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_LOGO',
      message: e,
      statusCode: 500,
    });
  }
};

const updateAdEmbed = async ({ userId, embed = '' }) => {
  try {
    await userInfoLib.update({
      userId,
      gamingAdEmbed: embed,
    });
  } catch (e) {
    throw new BallotError({
      id: 'GAME_UPDATE_AD_EMBED',
      message: e,
      statusCode: 500,
    });
  }
};

export default {
  activate,
  enable,
  getVotersInfo,
  getSettings,
  updateAttachedPollGroups,
  updateLogo,
  updateAdEmbed,
  setCanGamify,
};
