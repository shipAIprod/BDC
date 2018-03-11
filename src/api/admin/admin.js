import User from '../users/user.model';
import Group from '../../models/group';
import Plan from '../../models/plan';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';

export const getSearchPage = (req, res) => {
  res.render('admin-dashboard/userSearch', {
    basePath: process.env.API_ROOT
  });
};

export const checkIsAdmin = function (req, res, next) {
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
        // res.redirect('/');
        return;
      }
    })
};

const userData = {
  user: null,
  userSettings: null,
  userTemplates: null
};

const noEmailErr = function() {
  return res.status(404).json({
    error: 'User not found',
    code: 'EMPTY_EMAIL'
  });
};

const noUserErr = function() {
  return res.status(404).json({
    error: 'User not found',
    code: 'NO_USER'
  });
};

export const getUserByEmail = (req, res) => {
  if (!req.query.email) {
    noEmailErr();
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
        noUserErr();
      }
      userData.user = user;
      let userId = user.id;
      UserSettings.findOne({
        where: {
          userId: userId
        }
      })
      .then((userSettings) => {
        if (!userSettings) {
          noUserErr();
        }
        userData.userSettings = userSettings;
        UserTemplate.findAll({
          where: {
            userId: userId
          }
        })
        .then((userTemplates) => {
          if (!userTemplates) {
            noUserErr();
          }
          userData.userTemplates = userTemplates;
          res.send({
            userData
          })
        })
      })
  });
};
