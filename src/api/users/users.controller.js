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
      let array = [];
      for (let template of templates) {
        Template.findOne({where: {templateId: template.templateId}})
          .then((template) => {
            array.unshift(template);
            if (array.length === templates.length) {
              res.status(200).json(array);
            }
          });
      }
    });
}

export function getUserWidgetBackgrounds(req, res) {
  return UserWidget.findAll({where: {userId: req.user.id}})
    .then((widgets) => {
      let backgroundAssets = [];
      for (let widget of widgets) {
        Widget.findAll({where: {widgetId: widget.widgetId}})
          .then((backgrounds) => {
            for (let background of backgrounds) {
              Asset.findOne({where: {id: background.backgroundId, type: "background"}})
                .then((asset) => {
                  backgroundAssets.unshift(asset);
                  if(backgroundAssets.length === backgrounds.length) {
                    res.status(200).json(backgroundAssets);
                  }
                })
            }
          });
      }
    });
}
