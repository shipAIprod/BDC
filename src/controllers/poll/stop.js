import update from './update';
import getPoll from './getPoll';
import removePollDDB from './DDB/removePoll';
import Sequelize from 'sequelize';
import * as webPollLib from '../../lib/webPoll';
import * as pollSettingsLib from '../../lib/pollSettings';
import BallotError from '../../lib/errors/BallotError';

export default async function (pollId, userId) {
  try {
    await update.updateByKeyValuesAsync(pollId, userId, ['isActive', 'stopDate'], [false, Sequelize.fn('NOW')]);
    // @todo replace this function with async one
    getPoll.getPollByPollIdAndUserId(pollId, userId, async (poll) => {
      poll.poll_setting.scheduled &&
      await pollSettingsLib.updateByPollId({
        pollId,
        data: { scheduled: false }
      });
    }, () => {
      console.log('error when getting poll in stop poll functionality');
    });
    // @todo replace this function with async one
    removePollDDB({
      pollId,
      isDeletion: false,
      userId
    }, async (e) => {
      if (e) {
        throw new BallotError({
          message: e,
          id: 'STOP_POLL',
          statusCode: 400
        });
      }
      await webPollLib.stopPoll(pollId);
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'STOP_POLL',
      statusCode: 400
    });
  }
}
