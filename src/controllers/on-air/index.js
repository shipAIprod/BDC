import * as userController from '../../api/users';
import * as userLib from '../../lib/users';
import getPoll from '../poll/getPoll';
import OnAirSchedule from '../../models/on_air_schedule';
import Template from '../../models/template';
import Asset from '../../models/asset';
import UserTemplate from '../../models/user_template';
import UserTemplateProperties from '../../models/user_template_properties';
import moment from 'moment';
import sequelize from 'sequelize';
import database from '../../lib/database';
import * as userTemplateLib from '../../lib/userTemplates';
import BallotError from '../../lib/errors/BallotError';
const { Op } = sequelize;
const possibleUserTemplatePropertyKeys = [
  'chroma',
  'questionFontSize',
  'optionFontSize',
  'templateSize'
];

export function checkTemplateOwnership({userId, templateId}, cb) {
  userTemplateLib.isUserTemplate(userId, templateId, (err, title) => {
    if (err) {
      return cb(true);
    }
    cb(null, title);
  });
}

export function getActiveOATemplate(userId, cb) {
  OnAirSchedule.findOne({
    where: {
      userId,
    },
    order: [
      ['showingDateTime', 'DESC'],
    ],
    having: {
      showingDateTime: {
        [Op.lte]: new Date(),
      },
    },
    include: Template,
  })
  .then((data) => {
    let templateTitle = 'instructionsListOA';
    if (data && data.template && data.template.title) {
      templateTitle = data.template.title;
    }

    cb(null, templateTitle);
  })
  .catch((err) => {
    cb(err);
  });
}

export function setPollData(req, cb) {
  userLib.userInfoDeprecated(req.user.id, (err, {accountName}) => {
    if (err || !accountName) {
      return cb(true);
    }

    req.viewModel.accountName = accountName;
    req.viewModel.rankingsLink += accountName;
    req.viewModel.reload = req.reload;
    req.viewModel.ctaString = req.user.user_setting.ctaString;
    req.viewModel.userPhoneNumber = req.user.formattedPhoneNumber;

    if (req.reload) {
      getPoll.getActivePollByAccount(accountName, (err, poll) => {
        if (err) {
          return cb(true);
        }
        req.viewModel.pollInfo = JSON.stringify(poll);
        cb();
      });
    } else {
      getPoll.getPollByPollIdAndUserId(req.pollId, req.user.id, (poll) => {
        req.viewModel.pollInfo = JSON.stringify(poll);
        cb();
      }, (err) => {
        cb(true);
      });
    }
  });
}

export function setSchedule({userId, templateId, templateList}, cb) {
  checkTemplateOwnership({userId, templateId}, (err) => {
    if(err) {
      return cb(true);
    }

    const schedules = [];
    for (let i = 0; i< templateList.length; i++) {
      if (!templateList[i].OAScheduleDate || !moment(templateList[i].OAScheduleDate).isValid()) {
        return cb(true);
      }
      schedules.push({
        userId,
        showingDateTime: templateList[i].OAScheduleDate,
        templateId,
      });
    }

    return database.transaction((transaction) => {
      return OnAirSchedule.destroy({
        where: {
          userId,
          templateId
        },
        transaction
      })
      .then(() => {
        return OnAirSchedule.bulkCreate(schedules, {transaction});
      });
    })
    .then((result) => {
      cb(null);
    })
    .catch((err) => {
      cb(err);
    });
  });
}

export function getSchedule(userId, templateId, cb) {
  OnAirSchedule.findAll({
    attributes: ['id', 'showingDateTime'],
    where: {
      userId
    },
    include: {
      model: Template,
      where: {
        templateId
      }
    }
  })
  .then((data) => {
    if(!data || !data.length) {
      return cb(true);
    }
    cb(null, data);
  })
  .catch((err) => {
    cb(err);
  });
}

export const isKnownUserTemplateProperty = (key) => possibleUserTemplatePropertyKeys.indexOf(key) !== -1;

export const getUserTemplate = async ({ userId, userTemplateId }) => {
  try {
    const {
      id,
      templates: [
        {
          templateId,
          name
        }
      ],
      user_template_properties: properties
    } = await UserTemplate.findOne({
      where: {
        userId,
        id: userTemplateId
      },
      attributes: ['id'],
      include: [
        {
          model: Template,
          where: {
            type: 'on-air'
          },
          attributes: ['templateId', 'title', 'name']
        },
        UserTemplateProperties
      ]
    });
    return {
      id,
      templateId,
      name,
      properties
    };
  } catch(e) {
    throw new BallotError({ message: e, id: 'GET_USER_TEMPLATE_PROPERTIES', statusCode: 400 });
  }
};

export const updateUserTemplateProperty = async ({ userTemplateId, key, value }) => {
  try {
    return await UserTemplateProperties.upsert({
      userTemplateId,
      key,
      value
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'UPDATE_USER_TEMPLATE_PROPERTY', statusCode: 500 });
  }
};

export function getTemplates(userId, cb) {
  UserTemplate.findAll({
    where: {
      userId
    },
    attributes: ['id'],
    order: [
      [sequelize.literal('templates.name'), 'ASC']
    ],
    include: {
      model: Template,
      where: {
        type: 'on-air'
      },
      attributes: ['templateId', 'title', 'name'],
      include: {
        model: Asset,
        attributes: ['uri']
      }
    }
  })
  .then((data) => {
    if(!data || !data.length) {
      return cb(true);
    }
    cb(null, data.map(({ id, templates: [{ templateId, asset, name }] }) => ({
      id,
      templateId,
      image: `${process.env.NODE_ENV === 'local' ? `http://localhost:${process.env.FRONTEND_PORT}` : ''}${asset.uri}`,
      name
    })));
  })
  .catch((err) => {
    cb(err);
  });
}

