import update from '../../controllers/poll/update';
import create from './create';
import responseController from '../../controllers/responseLimit';


let editPollInRDS = (req, res, next) => {
  update.updatePollQuestion(req.body, (err) => {
    if (err) return res.status(400);
    update.updatePollSettings(req.body, (err) => {
      if (err) return res.status(400);
      update.updateOptions(req.body, (err) => {
        next();
      });
    });
  });
};

export default function() {
  return [responseController.checkResponseLimit(), editPollInRDS, create.insertIntoDDB];
}
