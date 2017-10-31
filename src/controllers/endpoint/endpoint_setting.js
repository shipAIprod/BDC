import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';

export function getSetting(req, res, next) {
  if (!req.accountName) {
    req.requireLogin = false;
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
      req.requireLogin = data.endpoint_settings[0] ? data.endpoint_settings[0].requireLogin : false;
      next();
    })
    .catch((err) => {
      return res.status(400).end();
    });
  }
}
