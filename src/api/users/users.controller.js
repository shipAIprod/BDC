import {UniqueConstraintError} from 'sequelize/lib/errors';
import User from './user.model';
import Poll from '../../models/poll';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import UserWidget from '../../models/user_widget';
import UserSettings from '../../models/user_settings';
import Widget from '../../models/widget';
import Asset from '../../models/asset';
import GroupAsset from '../../models/group_asset';
import UserGroup from '../../models/user_group';
import Group from '../../models/group';
import Plan from '../../models/plan';
import Customer from '../../controllers/payment/customer';
import Stripe from 'stripe';
import {BadRequestError, HttpError} from '../../lib/errors/http';

const maxPasswordCharCount = 8;

export function index(req, res) {
  return User.findAll()
    .then(users => res.status(200).json({users}));
}

export function me(req, res) {
  return User.findOne({where: {id:  req.user.id}, include: [
    Plan
  ]})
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
  if (req.body.password.length < maxPasswordCharCount) {
    const message = 'The password length should be at least ' + maxPasswordCharCount + ' characters';
    return next(new BadRequestError(message));
  }

  req.body.accountName = null;
  User.create(req.body)
    .then(user => {
      req.body.userId = user.id;
      req.body.email = user.email;
      next();
    })
    .catch((err) => {
      if (err instanceof UniqueConstraintError) {
        let message = '';
        let fieldName = err.errors[0] && err.errors[0].path;
        if (fieldName === 'email') {
          message = 'User with the specified email already exists';
        } else if (fieldName === 'accountName') {
          message = 'User with the specified account name exists';
        } else if (fieldName === 'phoneNumber') {
          message = 'User with the specified phone number exists';
        }
        next(new HttpError(message, 409));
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
        let count = 0;
        for (let templateData of templatesData) {
          Asset.findOne({where: {id: templateData.assetId}})
          .then((asset)=> {
            templateData.dataValues.image = asset.uri;
            if(count === templatesData.length - 1) {
              res.status(200).json(templatesData);
            }
            count++;
          });
        }
      });
    });
}

export function getUserWidgetBackgrounds(req, res) {
  return getGroupBackgrounds(req.user.id, (groupBackgrounds) => {
    Asset.findAll({
      where: {
        type: "background",
        hidden: false
      }
    })
    .then((backgrounds) => {
      res.status(200).json([...backgrounds, ...groupBackgrounds]);
    });
  });
}

function getGroupBackgrounds(userId, cb) {
  Asset.findAll({
    where: {
      type: "background",
      hidden: true
    },
    include: [
      {
        model: GroupAsset,
        include: [
          {
            model: Group,
            include: [
              {
                model: UserGroup,
                where: {
                  userId
                }
              }
            ]
          }
        ]
      }
    ]
  })
  .then(cb);
}

export function findUserByEmail(req, res, next) {
  if (!req.body.email) {
    res.status(404).json({error: 'User not found', code: 'EMPTY_EMAIL'});
    return;
  }
  return User.findOne({where: {email: req.body.email}})
     .then(user => {
       if (!user) {
         res.status(404).json({error: 'User not found', code: 'NO_USER'});
         return;
       }
       req.user = user;
       next();
     });
}

export function updateUserPasswordById(req, res, next) {
  if (!req.body.password || !req.userId) {
    next(new BadRequestError({error: 'missing data'}));
  }

  if (req.body.password.length < maxPasswordCharCount) {
    const message = 'The password length should be at least ' + maxPasswordCharCount + ' characters';
    res.status(400).json({message: message, code: 'SHORT_PASS'});
    return;
  }

  User.update(
    { password: req.body.password },
    {
      individualHooks: true,
      where: {id: req.userId}
    }
  ).then(user => {
    next();
  });
}

export function isFreeAccount (req, res) {
  const userId = req.user.id;
  User.findOne({where: {userId}, include: [
    {model: Plan}
  ]}).then(user => {
    if(user && user.plan && user.plan.price === 0) {
      res.send({freeUser: true});
    } else {
      res.send({freeUser: false});
    }
  })
}

let getUserByAccountName = (accountName, clb) => {
  return User.findOne({where: {accountName: accountName}})
    .then(user => clb(user));
};

let getUserByPollId = (pollId, clb) => {
  Poll.findOne({where: {id: pollId}})
  .then(poll => {
    User.findOne({where: {userId: poll.userId}})
    .then(user => clb(user));
  });
};

export function getUserSettings(req, res) {
  let userId = req.user.id;
  UserSettings.findOne({where: {userId}})
  .then((userSettings) => {
    res.send(userSettings);
  }).catch((err) => {
    res.status(400).end();
  });
}

export function getUserTransactions(req, res) {
  let stripe = Stripe(process.env.stripeSecretKey);
  Customer.getExistingCustomerId(req.user.id, (customerId) => {
    if (customerId) {
      stripe.charges.list({
          limit: 5,
          customer: customerId
        }, function(err, charges) {
          if (err) {
            console.log('err', err);
            res.status(400).json({err: 'Error while getting charges list'});
            return;
          }
          res.send(charges);
        }
      );
    } else {
      return res.status(400).json({err: 'Error while getting charges list'});
    }
  });
}

export default getUserByPollId;
