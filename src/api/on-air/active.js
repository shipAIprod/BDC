import * as controller from '../../controllers/on-air';

export function setTemplateSchedule(req, res) {
  if (typeof req.body.schedule !== 'string' ||
      typeof req.body.templateTitle !== 'string') {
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
  if (typeof req.query.templateTitle !== 'string') {
    return res.status(404).end();
  }
  controller.getSchedule(req.user.id, req.query.templateTitle, (err, data) => {
    if(err) {
      return res.status(404).end();
    }
    res.send(data);
  });
}