import * as userController from '../../api/users/users.controller';
import getPoll from '../poll/getPoll';
import model from '../model/template';
import OnAirSchedule from '../../models/on_air_schedule';
import Template from '../../models/template';
import moment from 'moment';

export function checkTemplateOwnership({userId, templateTitle}, cb) {
  userController.isUserTemplate(userId, templateTitle, (response) => {
    if (!response.access) {
      return cb(true);
    }
    cb(null);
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
        $lte: new Date(),
      },
    },
    include: Template,
  })
  .then((data) => {
    let templateTitle = 'instructionsQuestionOnlyOA';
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
  userController.userInfo(req.user.id, (err, {accountName}) => {
    if (err || !accountName) {
      return cb(true);
    }

    req.viewModel.accountName = accountName;
    req.viewModel.rankingsLink += accountName;
    req.viewModel.reload = req.reload;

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

function getTemplateIdByTitle(templateTitle, cb) {
  Template.findOne({
    where: {
      title: templateTitle
    },
    attributes: ['templateId']
  })
  .then((data) => {
    if(!data || !data.templateId) {
      return cb(true);
    }
    cb(null, data.templateId);
  })
  .catch((err) => {
    cb(err);
  });
}

// export function removeFromSchedule(listToBeDeleted, callback) {
//   OnAirSchedule.destroy({
//     where: {id: listToBeDeleted }
//   })
//     .then((done) => {
//     typeof callback === 'function' && callback();
//   }).catch((err) => {
//     typeof callback === 'function' && callback(err);
//   });
// }

export function setSchedule({userId, templateTitle, listToBeAdded}, cb) {
  getTemplateIdByTitle(templateTitle, (err, templateId) => {
    if(err) {
      return cb(true);
    }

    const schedules = [];
    for (let i = 0; i< listToBeAdded.length; i++) {
      if (!listToBeAdded[i].OAScheduleDate || !moment(listToBeAdded[i].OAScheduleDate).isValid()) {
        return cb(true);
      }
      schedules.push({
        userId,
        showingDateTime: listToBeAdded[i].OAScheduleDate,
        templateId,
      });
    }
    OnAirSchedule.bulkCreate(schedules)
    .then(() => {
      cb(null);
    })
    .catch((err) => {
      cb(err);
    });
  });
}

export function getSchedule(userId, templateTitle, cb) {
  OnAirSchedule.findAll({
    attributes: ['id', 'showingDateTime'],
    where: {
      userId
    },
    include: {
      model: Template,
      where: {
        title: templateTitle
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

export function getScheduleList(userId, templateTitles, cb) {
  OnAirSchedule.findAll({
    attributes: ['showingDateTime'],
    where: {
      userId
    },
    include: {
      model: Template,
      attributes: ['title'],
      where: {
        title: {
          $in: templateTitles
        }
      }
    }
  })
  .then((data) => {
    let returnData = [];
    data.forEach((item) => {
      returnData.push({
        showingDateTime: item.showingDateTime,
        templateTitle: item.template.title
      });
    });
    cb(null, returnData);
  })
  .catch((err) => {
    cb(err);
  });
}
