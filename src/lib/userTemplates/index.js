import UserTemplate from '../../models/user_template';
import Template from '../../models/template';

export const isUserTemplate = (userId, templateId, cb) => {
  UserTemplate.findOne({
    where: {
      userId,
      templateId,
    },
    include: {
      model: Template,
      attributes: ['title'],
    },
  })
  .then((data) => {
    if (!data || !data.templates ||
      !data.templates.length || !data.templates[0].title) {
      return cb(true);
    }
    cb(null, data.templates[0].title);
  })
  .catch((err) => cb(err));
};