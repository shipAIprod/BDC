import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';
import * as pollLib from '../../lib/poll';
import * as userLib from '../../lib/users';
import * as userInfoLib from '../../lib/userInfo';
import * as responseLimitLib from '../../lib/responseLimit';
import * as planLib from '../../lib/plans/index';
import { getMonthlyLimit } from '../../api/responseLimit';

function getGamificationSetting(settings) {
  let response = {
    gamify: false
  };
  if (settings && settings.endpoint_settings &&
     settings.endpoint_settings.length) {
    response = settings.endpoint_settings[0].dataValues;
  }
  response.enabled = response.gamify && +response.canGamify;
  delete response.gamify;
  return response;
}

/** @type {import('express').RequestHandler} */
export const getByAccountName = async (req, res, next) => {
  try {
    let user = null;
    req.gamify = false;
    if (req.accountName) {
      user = await userLib.getUserByAccountNameAsync(req.accountName);
    } else if (req.playState === 'static') {
      const poll = await pollLib.get.byId(req.pollId);
      user = await userLib.getOne(poll.userId);
      req.accountName = user.dataValues.accountName;
    }
    req.user = (user || {}).dataValues;
    let gamingAuthMethods = {
      email: false,
      passwordFree: false,
      facebook: false,
      google: false,
      microsoft: false
    };
    if ((user || {}).dataValues) {
      gamingAuthMethods = await userInfoLib.get(user.dataValues.userId);
      const plan = await planLib.getByUserId(user.dataValues.userId);
      const { planLimit } = await responseLimitLib.getPlanInfo(user.dataValues.userId);
      const planLimitCalculated = plan.plan_length.name === 'year' ? getMonthlyLimit(planLimit) : planLimit;
      const responseCount = await responseLimitLib.getMonthlyResponseCount(user.dataValues.userId);
      req.planLimits = {
        planLimit: planLimitCalculated,
        responseCount,
        planLimitReached: responseCount >= planLimitCalculated
      };
    }
    req.authenticationMethods = gamingAuthMethods;
    next();
  } catch (err) {
    next(err);
  }
};

export const getByUserId = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    req.gamify = getGamificationSetting(await User.findOne({
      where: {
        userId
      },
      include: [{
        model: EndpointSetting
      }]
    }));
    next();
  } catch (e) {
    next(e);
  }
};
