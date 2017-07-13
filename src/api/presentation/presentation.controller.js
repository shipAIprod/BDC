import connection from '../../modules/DDBConnection';
//import getActivePollByAccount from '../poll/active';
import poll from '../poll/active';
import getPollById from '../../modules/getPollById';
import getUserByPollId from '../users/users.controller';

export function getPresentationPage(req, res) {
  let pollId = req.params.id;
  let pollInfo;
  poll.getPollByPollId(pollId, poll => {
    pollInfo = poll.dataValues;
    getUserByPollId(pollId, user => {
      getPollById(pollId, poll.dataValues.userId, poll => {
        res.render('presentation', {
            pollInfo: JSON.stringify(poll.dataValues),
            user: JSON.stringify(user.dataValues),
            basePath: process.env.HTTP_ROOT,
        });
      });
    });
  });
};

