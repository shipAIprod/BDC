import connection from '../../modules/DDBConnection';
import * as updateFeedback from '../../controllers/feedback/update';

export function stateChange(req, res) {
  if (!req.body.id || !req.body.id.length ||
      !req.body.state || !req.body.state.length ||
    ['archived', 'unread', 'starred'].indexOf(req.body.state) === -1) {
    return res.status(400).json('Invalid data');
  }

  updateFeedback.state(req.user.id, req.body.id, req.body.state, (err, result) => {
    if (err || !result) {
      return res.status(400).json('feedback is not updated');
    }
    res.json(true);
  });
}

export function remove(req, res) {
  if (!req.params.id || !req.params.id.length) {
    return res.status(400).json('Invalid id');
  }
  const params = {
    TableName: "feedback",
    Key: {
      "feedbackId": req.params.id
    }
  };

  connection.delete(params, function(err, data) {
    if (err) {
      return res.status(400).json(err);
    }
    res.json(true);
  });
}
