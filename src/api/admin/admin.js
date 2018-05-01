import connection from '../../modules/DDBConnection';
import database from '../../lib/database.js';
import Sequelize from 'sequelize';
import controller from '../../controllers/responseLimit';
import User from '../users/user.model';
import Group from '../../models/group';
import Plan from '../../models/plan';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';
import PlanLimits from '../../models/plan_limit';
import Template from '../../models/template';
import { getCountryCallingCode } from 'libphonenumber-js';

export const getSearchPage = (req, res) => {
  res.render('admin-dashboard/userSearch', {
    basePath: process.env.API_ROOT,
    redirectPath: process.env.SERVER_ORIGIN
  });
};

const updateAccountName = function(req, res, next) {
  const pattern = /^[a-zA-Z0-9]*$/;
  let newAccountName = req.body.newName;
  if (!newAccountName) {
    console.log("Empty account name");
    next();
    return;
  }
  if (!pattern.test(newAccountName)) {
    return res.status(400).json({ error: 'Invalid account name' });
  }
  User.count({
      where: {
        accountName: newAccountName
      }
    })
    .then((userCount) => {
      if (userCount) {
        return res.status(409).json({ error: 'Account name already taken' });
      }
      User.update({
          accountName: newAccountName
        }, {
          where: {
            userId: req.body.userId
          }
        })
        .then(() => {
          console.log('Updated account name');
          next();
        })
        .catch((err) => {
          console.log('Error updating account name', err);
          return res.status(500).json({ error: 'Error while updating account name' });
        });
    })
    .catch((err) => {
      console.log("Couldn't update account name", err);
      return res.status(500).json({ error: 'Error while updating account name' });
    });
};

const updateUserLogo = function(req, res, next) {
  let newLogo = req.body.newLogo;
  if (!newLogo) {
    console.log("Not updating logo");
    next();
    return;
  }
  if (newLogo.indexOf('http') === -1) {
    return res.status(400).json({ error: 'Missing "http" in front of the logo URL' });
  }
  User.update({
      logo: newLogo
    }, {
      where: {
        userId: req.body.userId
      }
    })
    .then(() => {
      console.log("Changed user logo");
      next();
    })
    .catch(() => {
      console.log("Could not update logo");
      return res.status(500).end();
    });
};

const removeTemplates = function(req, res, next) {
  let userId = req.body.userId;
  UserTemplate.destroy({
      where: {
        userId
      }
    })
    .then((data) => {
      console.log("Templates deleted:", data);
      next();
    })
    .catch((err) => {
      console.log("Couldn't delete templates", err);
      return res.status(500).end();
    });
};

const addTemplates = function(req, res, next) {
  let templates = [];
  let newTemplates = req.body.newTemplates;
  for (var i = 0; i < newTemplates.length; i++) {
    templates.push({
      userId: req.body.userId,
      templateId: parseInt(newTemplates[i], 10)
    });
  }
  UserTemplate.bulkCreate(templates)
    .then(() => {
      console.log('Created new templates');
      next();
    }).catch((err) => {
      console.log('Error adding new templates', err);
      res.status(500).json({ error: 'Error while creating user templates' });
    });
};

const deleteStripeID = function(req, res, next) {
  let deleteID = req.body.resetPaymentData;
  if (Number(deleteID) === 0) {
    console.log("Not deleting stripe id");
    next();
    return;
  }
  UserSettings.update({
      stripeCustomerId: null
    }, {
      where: {
        userId: req.body.userId
      }
    })
    .then(() => {
      console.log("Deleted StripeCustomerId");
      next();
    })
    .catch(() => {
      console.log("Could not delete StripeCustomerId");
      return res.status(500).json({ error: 'Error when deleting Stripe customerId' });
    });
};

const updateExpiryDate = function(req, res, next) {
  let newActivateDate = req.body.newActivateDate;
  if (!newActivateDate || newActivateDate === 'false') {
    console.log("Not changing expiry date");
    next();
    return;
  }
  let activatingDate = new Date(newActivateDate);
  UserSettings.update({
      activatingDate: activatingDate.toISOString()
    }, {
      where: {
        userId: req.body.userId
      }
    })
    .then((userSettings) => {
      console.log("Updated account expiry date");
      next();
    }).catch((err) => {
      console.log('Error when changing activating date', err);
      return res.status(500).json({ error: 'Error when changing activating date' });
    });
};

const updateResponses = function(req, res, next) {
  let newResponses = req.body.newResponses;
  if (!newResponses) {
    console.log("Not updating responses");
    next();
    return;
  }

  let params = {
    TableName: "user-info",
    Key: {
      userId: +req.body.userId
    },
    UpdateExpression: "set planLimit = :limit",
    ExpressionAttributeValues: {
      ":limit": +newResponses
    },
    ReturnValues: "UPDATED_NEW"
  };

  connection.update(params, (err, data) => {
    if (err) {
      console.log("Error when updating responses", err);
      return res.status(500).json({ error: 'Error when updating responses' });
    }
    next();
  });
};

const updatePhoneNumber = function(req, res, next) {
  let newNumber = req.body.newNumber;
  let newPhoneSID = req.body.phoneSID;
  let newCountryCode = req.body.newCountryCode;
  if (!newPhoneSID || !newNumber) {
    console.log("Not updating phone number");
    next();
    return;
  }
  const newCountryCodeNumeric = !newCountryCode ? '1' : getCountryCallingCode(newCountryCode);
  const fullPhoneNumber = +`${newCountryCodeNumeric}${newNumber}`;

  let params = {
    TableName: "user-info",
    Key: {
      userId: +req.body.userId
    },
    UpdateExpression: "set phoneNumber = :number",
    ExpressionAttributeValues: {
      ":number": fullPhoneNumber
    },
    ReturnValues: "UPDATED_NEW"
  };

  UserSettings.update({
      phoneSID: newPhoneSID
    }, {
      where: {
        userId: req.body.userId
      }
    })
    .then(() => {
      User.update({
          phoneNumber: newNumber,
          countryCode: newCountryCode || null
        }, {
          where: {
            userId: req.body.userId
          }
        })
        .then(() => {
          console.log("Updated phone number in auth_user");
          connection.update(params, (err, data) => {
            if (err) {
              console.log("Error when updating phone number", err);
              return res.status(500).json({ error: 'Error when updating phone number' });
            }
            next();
          });
        })
        .catch(() => {
          console.log("Could not update auth_user");
          return res.status(500).json({ error: 'Error when updating phone number' });
        });
    })
    .catch((err) => {
      console.log("Could not update user_settings");
      return res.status(500).json({ error: 'Error when updating phone SID' });
    });
};

const updateEmail = function(req, res, next) {
  let newEmail = req.body.newEmail;
  if (!newEmail) {
    console.log("Not updating email");
    next();
    return;
  }
  let params = {
    TableName: "user-info",
    Key: {
      userId: +req.body.userId
    },
    UpdateExpression: "set email = :email",
    ExpressionAttributeValues: {
      ":email": newEmail
    },
    ReturnValues: "UPDATED_NEW"
  };

  User.count({
      where: {
        email: newEmail
      }
    })
    .then((userCount) => {
      if (userCount) {
        return res.status(409).json({ error: 'Email is already taken' });
      }
      User.update({
          email: newEmail
        }, {
          where: {
            userId: req.body.userId
          }
        })
        .then(() => {
          console.log("Updated email in auth_user");
          connection.update(params, (err, data) => {
            if (err) {
              console.log("Error when updating email", err);
              return res.status(500).json({ error: 'Error when updating email' });
            }
            next();
          });
        })
        .catch(() => {
          console.log("Could not update auth_user");
          return res.status(500).json({ error: 'Error when updating email' });
        });
    })
    .catch((err) => {
      console.log("Couldn't update email", err);
      return res.status(500).json({ error: 'Error while updating email' });
    });
};

const updatePlan = (req, res, next) => {
  let userId = req.body.userId;
  let planId = req.body.newPlan;
  if (!planId) {
    res.status(200).end();
    return;
  }
  PlanLimits.findOne({
      where: {
        planId
      }
    })
    .then((plan) => {
      if (!plan) {
        return res.status(500).json({ error: 'Error when getting plan' });
      }
      User.update({
          planId
        }, {
          where: {
            userId: req.body.userId
          }
        })
        .then(() => {
          console.log("Updated planId in auth_user");
          let params = {
            TableName: "user-info",
            Key: {
              userId: +req.body.userId
            },
            UpdateExpression: "set planLimit = :limit",
            ExpressionAttributeValues: {
              ":limit": +plan.value
            },
            ReturnValues: "UPDATED_NEW"
          };
          connection.update(params, (err, data) => {
            if (err) {
              console.log("Error when updating responses", err);
              return res.status(500).json({ error: 'Error when updating responses' });
            }
            return res.status(200).end();
          });
        })
        .catch(() => {
          console.log("Could not update auth_user");
          return res.status(500).json({ error: 'Error when updating planId' });
        });
    })
    .catch((err) => {
      console.log("Could not find plan");
      return res.status(500).json({ error: 'Error when finding plan' });
    });
};

export const isAdmin = function(req, res, next) {
  let isAdmin = false;
  let caller = req.user;
  for (let i = 0; i < caller.groups.length; ++i) {
    if (['admin'].indexOf(caller.groups[i].dataValues.name.toLowerCase().trim()) !== -1) {
      isAdmin = true;
      next();
      break;
    }
  }
  if (!isAdmin) {
    return res.status(401).end();
  }
};

const noEmailErr = function(res) {
  return res.status(404).json({
    error: 'User not found',
    code: 'EMPTY_EMAIL'
  });
};

const noUserErr = function(res) {
  return res.status(404).json({
    error: 'User not found',
    code: 'NO_USER'
  });
};

export const getUserByEmail = (req, res) => {
  const userData = {
    user: null,
    userSettings: null,
    userTemplates: null,
    templates: null,
    responses: null
  };
  if (!req.query.email) {
    return noEmailErr(res);
  }
  User.findOne({
      where: {
        email: req.query.email
      },
      include: [
        Plan,
        Group
      ]
    })
    .then((user) => {
      if (!user) {
        console.log('[Admin Dashboard] Query=', req.query.email, 'User not found');
        return noUserErr(res);
      }
      userData.user = user;
      let userId = user.id;
      UserSettings.findOne({
          where: {
            userId
          }
        })
        .then((userSettings) => {
          if (!userSettings) {
            console.log('[Admin Dashboard] Query=', req.query.email, 'User Settings not found');
            return noUserErr(res);
          }
          userData.userSettings = userSettings;
          UserTemplate.findAll({
              where: {
                userId
              }
            })
            .then((userTemplates) => {
              if (!userTemplates) {
                console.log('[Admin Dashboard] Query=', req.query.email, 'User Templates not found');
                return noUserErr(res);
              }
              userData.userTemplates = userTemplates;
              Template.findAll()
                .then((templates) => {
                  if (!templates) {
                    console.log('[Admin Dashboard] Query=', req.query.email, 'Template list not found');
                    return noUserErr(res);
                  }
                  userData.templates = templates;
                  controller.getPlanInfo(userId, function(planLimit) {
                    userData.responses = {
                      userResponses: planLimit
                    };
                    res.send({
                      userData
                    });
                  });
                })
                .catch((err) => {
                  console.log('Error getting templates from database', err);
                  res.status(500).json({ error: 'Error while getting template list' });
                });
            })
            .catch((err) => {
              console.log('Error getting user templates from database', err);
              res.status(500).json({ error: 'Error while getting user template list' });
            });
        })
        .catch((err) => {
          console.log('Error getting user settings from database', err);
          res.status(500).json({ error: 'Error while getting user settings' });
        });
    })
    .catch((err) => {
      console.log('Error getting user from database', err);
      res.status(500).json({ error: 'Error while getting user' });
    });
};

export const updateUserData = () => {
  return [updateAccountName, updateUserLogo, removeTemplates, addTemplates, deleteStripeID, updateExpiryDate, updateResponses, updatePhoneNumber, updateEmail, updatePlan];
};
