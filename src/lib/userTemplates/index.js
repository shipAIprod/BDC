import { Op } from 'sequelize';

import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import BallotError from '../errors/BallotError';
import { seedDefaultUserTemplateProperties } from './defaults';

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
    return (await getUserTemplates(userId))
      .map(({ templateId }) => templateId);
  } catch (err) {
    throw new BallotError({
      id:'GET_USER_TEMPLATES_IDS',
      message: err,
      status: 500
    });
  }
};

export const getUserTemplates = async (userId) => {
  try {
    return await UserTemplate.findAll({
      where: {
        userId
      },
      raw: true
    });
  } catch (err) {
    throw new BallotError({
      id:'GET_USER_TEMPLATES',
      message: err,
      status: 500
    });
  }
};

export const bulkCreate = async (templatesInfo) => {
  try {
    const userTemplates = await UserTemplate.bulkCreate(templatesInfo);
    await seedDefaultUserTemplateProperties(userTemplates);
    return userTemplates;
  } catch (err) {
    throw new BallotError({
      id: 'BULK_CREATE_USER_TEMPLATES',
      message: err,
      status: 500
    });
  }
};

export const getAll = async () => {
  try {
    return await Template.findAll();
  } catch (err) {
    throw new BallotError({
      id: 'GET_ALL_TEMPLATES',
      message: err,
      status: 500
    });
  }
};

export const removeTemplates = async (userId, templateIds) => {
  try {
    return await UserTemplate.destroy({
      where: {
        userId,
        templateId: {
          [Op.in]: templateIds
        }
      },
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_TEMPLATES', statusCode: 500 });
  }
};