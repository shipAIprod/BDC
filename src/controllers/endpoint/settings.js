import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';

function getGamificationSetting(settings) {
  let response = {
    enabled: false
  };
  if(settings && settings.endpoint_settings &&
     settings.endpoint_settings.length) {
    response = settings.endpoint_settings[0].dataValues;
  }
  if(response.gamify) {
    response.enabled = response.gamify;
    delete response.gamify;
  }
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
      include: [{
        model: EndpointSetting
      }]
    })
    .then((data) => {
      req.gamify = getGamificationSetting(data.dataValues);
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
