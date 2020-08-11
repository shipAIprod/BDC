import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import BallotError from '../errors/BallotError';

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

export const getUserTemplateIds = async (userId) => {
  try {
    return await UserTemplate.findAll({
      where: {
        userId
      },
      raw: true
    }).map((userTemplate) => userTemplate.templateId);
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_USER_TEMPLATES', status: 500 });
  }
};