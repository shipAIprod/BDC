import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';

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

export function getByAccountName(req, res, next) {
  if (!req.accountName) {
    req.gamify = false;
    next();
  } else {
    User.findOne({
      where: {
        accountName: req.accountName
      },
      include: [
        { model: EndpointSetting },
        { model: UserSettings }
      ]
    })
    .then((data) => {
      req.gamify = getGamificationSetting(data && data.dataValues);
      req.user = data.dataValues;
      next();
    })
    .catch((err) => {
      return res.status(400).end();
    });
  }
}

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
