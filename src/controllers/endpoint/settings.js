import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';
import * as pollLib from '../../lib/poll';
import * as userLib from '../../lib/users';

function getGamificationSetting(settings) {
  let response = {
    gamify: false
  };
  if(settings && settings.endpoint_settings &&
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
    if (req.accountName) {
      const user = await userLib.getUserByAccountNameAsync(req.accountName);
      req.gamify = getGamificationSetting(user && user.dataValues);
      req.user = user.dataValues;
    } else if (req.playState === 'static') {
      const poll = await pollLib.get.byId(req.pollId);
      const user = await userLib.getOne(poll.userId);
      req.gamify = false;
      req.user = user.dataValues;
    } else {
      req.gamify = false;
    }
    next();
  } catch (err) {
    next(err);
  }
};

export function getByUserId(req, res) {
  User.findOne({
    where: {
      userId: req.user.id
    },
    include: [{
      model: EndpointSetting
    }]
  })
  .then((data) => {
    req.gamify = getGamificationSetting(data);
    next();
  })
  .catch((err) => {
    return res.status(400).end();
  });
}
