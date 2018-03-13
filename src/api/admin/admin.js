import User from '../users/user.model';
import Group from '../../models/group';
import Plan from '../../models/plan';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import controller from '../../controllers/responseLimit';

export const getSearchPage = (req, res) => {
  res.render('admin-dashboard/userSearch', {
    basePath: process.env.API_ROOT
  });
};

export const isAdmin = function (req, res, next) {
  /*req.user check the app.js*/
  let isAdmin = false;
  User.findOne({
    where: {
      id: req.query.callerId
    },
      include: [
        Group
      ]
    })
    .then((caller) => {
      for (let i = 0; i < caller.groups.length; ++i) {
        if (['admin'].indexOf(caller.groups[i].name.toLowerCase().trim()) !== -1) {
          isAdmin = true;
          next();
          break;
        }
      }
      if (!isAdmin) {
        return res.status(401).end();
      }
    })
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
    noEmailErr(res);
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
        noUserErr(res);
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
            noUserErr(res);
          }
          userData.userTemplates = userTemplates;
          Template.findAll()
          .then((templates) => {
            if (!templates) {
              return console.log('error while getting template list');
            }
            userData.templates = templates;
            controller.getPlanInfo(userId, function(planLimit){
              userData.responses = {
                userResponses: planLimit
              }
              res.send({
                userData
              })
            })
          })
          .catch((err) => {
            console.log('error getting templates from database', err);
            res.status(400).json({error: 'error while getting template list'});
          })
        })
      })
  });
};
