import {UniqueConstraintError} from 'sequelize/lib/errors';

import User from './user.model';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import UserWidget from '../../models/user_widget';
import Widget from '../../models/widget';
import Asset from '../../models/asset';
import {BadRequestError} from '../../lib/errors/http';

export function index(req, res) {
  return User.findAll()
    .then(users => res.status(200).json({users}));
}

export function me(req, res) {
  return User.findOne({where: {id: req.user.id}})
    .then(user => res.status(200).json(user));
}

/**
 * Register a new user and authenticate the user
 *
 * @param  {Object} req Request
 * @param  {Object} res Result
 * @return {User}   User model
 */
export function create(req, res, next) {
  User.create(req.body)
    .then(() => res.status(204).end())
    .catch((err) => {
      if (err instanceof UniqueConstraintError) {
        const message = 'User with the specified email already exists';
        next(new BadRequestError(message));
      } else {
        next(err);
      }
    });
}

export function getUserTemplates(req, res) {
  return UserTemplate.findAll({where: {userId: req.user.id}})
    .then((templates) => {
      let templateIds = [];

      for(let template of templates) {
        templateIds.push(template.templateId);
      }
      Template.findAll({
        where: {
          templateId: {
            $in: templateIds
          }
        }
      })
      .then((templatesData) => {
        res.status(200).json(templatesData);
      });
    });
}

export function getUserWidgetBackgrounds(req, res) {
  return Asset.findAll({where: {type: "background"}})
    .then((backgrounds) => {
      res.status(200).json(backgrounds);
    });
}
