import Feedback from '../../models/feedback';
import * as getFeedback from '../../controllers/feedback/get';
import clients from '../../api/event/clients';
import Sequelize from 'sequelize';

const { Op } = Sequelize;

const batchProcess = async (feedbackIds, state, accountName, pollId) => {
  if (!feedbackIds.length) {
    if (state === 'all') {
      accountName &&
        clients.broadcast('/user', accountName, 'feedback', {
          delta: true,
          set: [{ action: 'reset' }],
        });
      pollId &&
        pollId !== -1 &&
        clients.broadcast('/poll', pollId, 'feedback', {
          delta: true,
          set: [{ action: 'reset' }],
        });
    }
    return;
  }

  // Process in batches of 25 to avoid overwhelming the database
  const batchSize = 25;
  const batch = feedbackIds.splice(0, batchSize);

  try {
    await Feedback.destroy({
      where: {
        feedbackId: {
          [Op.in]: batch,
        },
      },
    });
  } catch (err) {
    console.log('Error deleting feedback batch', err);
  }

  // Process remaining batches with a delay to prevent overloading
  setTimeout(() => batchProcess(feedbackIds, state, accountName, pollId), 100);
};

const deleteFeedback = ({ pollId, userId, state, accountName = null }, cb) => {
  const properties = { includedStates: ['archived', 'profane'] };
  if (state !== 'all') {
    properties.selected = state;
  }

  getFeedback.list(
    {
      pollId,
      order: 'latest',
      limit: -1,
      userId,
      properties,
    },
    (err, data) => {
      if (err) {
        console.log('Failed to get Feedback list to delete', err);
        return cb(err);
      }
      if (!data || !data.length) {
        return cb(null, {
          state: 'noFeedback',
        });
      }

      // Extract just the feedbackIds for deletion
      const feedbackIds = data.map((item) => item.feedbackId);

      // Start the batch deletion process
      batchProcess(feedbackIds, state, accountName, pollId);

      cb(null, {
        state: 'processing',
      });
    },
  );
};

const forPoll = ({ pollId, state }, cb) => {
  deleteFeedback({ pollId, state }, cb);
};

const forUser = ({ userId, state, accountName }, cb) =>
  userId && deleteFeedback({ pollId: -1, state, userId, accountName }, cb);

export default {
  forPoll,
  forUser,
};
