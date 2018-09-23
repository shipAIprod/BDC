import UserSettings from '../../models/user_settings';

export const getTemplateName = (userId, cb) => {
  UserSettings.findOne({
    where: {
      userId
    }
  })
  .then((data) => {
    cb(null, data.customPresentationTemplate);
  })
  .catch((err) => {
    cb(err);
  });
};