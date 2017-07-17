import connection from '../../modules/DDBConnection';
//import getActivePollByAccount from '../poll/active';
import poll from '../poll/active';
import getPollById from '../../modules/getPollById';
import getUserByPollId from '../users/users.controller';

let normalizeUserData = (user) => {
  let userData = user;
  delete userData.dataValues.password;
  delete userData.dataValues.salt;
  return userData;
};

export function getPresentationPage(req, res) {
  let pollId = req.params.id;
  let pollInfo;

  poll.getCurrentPrevNextPolls(pollId, data => {
    if (!data) {
      res.status(404).end();
    }
    pollInfo = data;
    getUserByPollId(pollId, user => {
      res.render('presentation', {
        pollInfo: JSON.stringify(pollInfo),
        user: JSON.stringify(normalizeUserData(user)),
        basePath: process.env.API_ROOT,
      });
    });
  });
};

