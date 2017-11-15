import * as controller from '../../controllers/on-air';
import moment from 'moment';

export function setTemplateSchedule(req, res) {
  if (!req.body ||
      typeof req.body.id !== 'string' ||
      !req.body.id ||
      !req.body.templateList || !req.body.templateList.length
    ) {
    return res.status(404).end();
  }
  controller.setSchedule({
    userId: req.user.id,
    templateId: req.body.id,
    templateList: req.body.templateList
  }, (err) => {
    if(err) {
      console.log('Failed to setSchedule', err);
      return res.status(404).end();
    }
    res.status(200).end();
  });
}

export function getTemplateSchedule(req, res) {
  if (!req.query ||
      typeof req.params.id !== 'string' ||
      !req.params.id) {
    return res.status(404).end();
  }
  controller.getSchedule(req.user.id, req.params.id, (err, data) => {
    if (err) {
      return res.status(404).end();
    }
    res.send(data);
  });
}
