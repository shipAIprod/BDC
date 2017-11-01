import EndpointSetting from '../../models/endpoint_setting';
import User from '../../models/user';

export function get(req, res, next) {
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
      req.requireLogin = false;
      if(data && data.endpoint_settings &&
         data.endpoint_settings.length &&
         data.endpoint_settings[0].requireLogin) {
        req.requireLogin = data.endpoint_settings[0].requireLogin;
      }
      next();
    })
    .catch((err) => {
      return res.status(400).end();
    });
  }
}
