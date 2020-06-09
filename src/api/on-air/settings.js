const { body: checkBody, validationResult } = require('express-validator');
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as controller from '../../controllers/on-air';
import BallotError from '../../lib/errors/BallotError';

const attachToRequestByUserTemplateId = async (req, res, next) => {
  try {
    if(!req.data) {
      req.data = {};
    }
    const {
      params: {
        userTemplateId
      },
      user: {
        id: userId
      }
    } = req;
    req.data.userTemplate = await controller.getUserTemplate({
      userId,
      userTemplateId
    });
    next();
  } catch(e) {
    next(e);
  }
};

const get = (req, res, next) => {
  try {
    const {
      data: {
        userTemplate
      }
    } = req;
    res.json(userTemplate);
  } catch(e) {
    next(e);
  }
};

const update = [
  checkBody('settingValue').isString().not().isEmpty().custom((value) => value.length <= 255),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        params: {
          userTemplateId,
          settingKey
        },
        body: {
          settingValue
        }
      } = req;
      if(typeof settingKey !== 'string' || !controller.isKnownUserTemplateProperty(settingKey)) {
        throw new BallotError({ message: 'Invalid parameters', id: 'UPDATE_SETTINGS', statusCode: 400 });
      }

      await controller.updateUserTemplateProperty({
        userTemplateId,
        key: settingKey,
        value: settingValue
      });
      res.sendStatus(200);
    } catch(e) {
      next(e);
    }
  }
];

export default {
  attachToRequestByUserTemplateId,
  get,
  update
};
