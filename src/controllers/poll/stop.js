import update from './update';
import getPoll from './getPoll';
import PollSettings from '../../models/poll_settings';
import removePollDDB from './DDB/removePoll';
import Sequelize from 'sequelize';
import * as webPollLib from '../../lib/webPoll';

export default function (pollId, userId, callback) {
  update.updateByKeyValues(pollId, userId, ['isActive', 'stopDate'], [false, Sequelize.fn('NOW')],
    () => {
      getPoll.getPollByPollIdAndUserId(pollId, userId, (poll) => {
        if(poll.poll_setting.scheduled) {
          PollSettings.update({scheduled: false},{where: {pollId}})
            .then(data => {
              console.log('Poll settings updated for poll ', pollId);
              console.log('returned data  ', data);
            }).catch(err => {
            console.log('error when updating poll settings scheduled', err);
          });
        }
      }, () => {
        console.log('error when getting poll in stop poll functionality');
      });
      removePollDDB({
        pollId,
        isDeletion: false,
        userId
      }, (err) => {
        if (err) {
          return callback(err);
        }
        webPollLib.stopPoll(pollId).then(() => {
          return callback(null, true);
        }).catch((err) => {
          return callback(err);
        });
      });
    }, error => callback(error));
}
