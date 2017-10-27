import * as controller from '../../controllers/on-air';
import moment from 'moment';

export function setTemplateSchedule(req, res) {
  if (!req.body ||
      typeof req.body.schedule !== 'string' ||
      !req.body.schedule ||
      typeof req.body.templateTitle !== 'string' ||
      !req.body.templateTitle ||
      !moment(req.body.schedule).isValid()) {
    return res.status(404).end();
  }
  controller.setSchedule({
    userId: req.user.id,
    templateTitle: req.body.templateTitle,
    showingDateTime: req.body.schedule
  }, (err) => {
    if(err) {
      return res.status(404).end();
    }
    res.status(200).end();
  });
}

export function getTemplateSchedule(req, res) {
  if (!req.query ||
      typeof req.query.templateTitle !== 'string' ||
      !req.query.templateTitle) {
    return res.status(404).end();
  }
  controller.getSchedule(req.user.id, req.query.templateTitle, (err, data) => {
    if(err) {
      return res.status(404).end();
    }
    res.send(data);
  });
}