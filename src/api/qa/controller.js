import getUserByPollId from '../users/users.controller';
import * as UserHelper from '../../helpers/user';
import getPoll from '../../controllers/poll/getPoll';

function getPageByPollId(pollId, res) {
  getPoll.getPollByPollId(pollId, (err, data) => {
    if (err || !data) {
      return res.status(404).end();
    }

    getUserByPollId(pollId, (user) => {
      res.render('questionAndAnswer', {
        pollInfo: JSON.stringify(data),
        user: JSON.stringify(UserHelper.normalizeUserData(user)),
        basePath: process.env.API_ROOT
      });
    });
  });
}


export function getQAPage(req, res, next) {
  if (!req.params.id || isNaN(Number(req.params.id))) {
    return res.status(404).end();
  }
  return getPageByPollId(req.params.id, res);
}
