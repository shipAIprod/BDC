import * as controller from '../../controllers/on-air';
import moment from 'moment';

export function setTemplateSchedule(req, res) {
  if (!req.body ||
      typeof req.body.templateTitle !== 'string' ||
      !req.body.templateTitle ||
      !req.body.listToBeAdded
    ) {
    return res.status(404).end();
  }
  if (req.body.listToBeAdded && req.body.listToBeAdded.length) {
    controller.setSchedule({
      userId: req.user.id,
      templateTitle: req.body.templateTitle,
      listToBeAdded: req.body.listToBeAdded
    }, (err) => {
      if(err) {
        return res.status(404).end();
      }
      res.status(200).end();
    });
  }
  
  // if (req.body.listToBeDeleted && req.body.listToBeDeleted.length) {
  //   controller.removeFromSchedule(req.body.listToBeDeleted, (err) => {
  //     if(err) {
  //       return res.status(404).end();
  //     }
  //     res.status(200).end();
  //   });
  // }
}

export function getTemplateSchedule(req, res) {
  if (!req.query ||
      typeof req.query.templateTitle !== 'string' ||
      !req.query.templateTitle) {
    return res.status(404).end();
  }
  controller.getSchedule(req.user.id, req.query.templateTitle, (err, data) => {
    if (err) {
      return res.status(404).end();
    }
    res.send(data);
  });
}

export function getTemplateScheduleList(req, res) {
  if (!req.query ||
      typeof req.query.templateTitles !== 'string' ||
      !req.query.templateTitles) {
    return res.status(404).end();
  }
  const templateTitles = req.query.templateTitles.split(',');
  if (!templateTitles.length) res.status(404).end();

  controller.getScheduleList(req.user.id, templateTitles, (err, data) => {
    if (err) {
      return res.status(404).end();
    }
    res.send(data);
  });
}
