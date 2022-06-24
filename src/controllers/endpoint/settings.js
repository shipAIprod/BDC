import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';
import * as pollLib from '../../lib/poll';
import * as userLib from '../../lib/users';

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
    req.gamify = false;
    if (req.accountName) {
      const user = await userLib.getUserByAccountNameAsync(req.accountName);
      req.user = user.dataValues;
    } else if (req.playState === 'static') {
      const poll = await pollLib.get.byId(req.pollId);
      const user = await userLib.getOne(poll.userId);
      req.user = user.dataValues;
    }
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
