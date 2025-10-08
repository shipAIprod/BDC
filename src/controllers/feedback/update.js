import Feedback from '../../models/feedback';
import * as getFeedback from '../../controllers/feedback/get';
import clients from '../../api/event/clients';

export const state = (userId, feedbackId, newState) =>
  new Promise(async (resolve, reject) => {
    try {
      const updateValues = {
        state: newState,
      };

      if (newState === 'starred') {
        updateValues.starredTimeStamp = new Date();
      }

      // First update the record (MySQL returns [affectedCount])
      const [affectedCount] = await Feedback.update(updateValues, {
        where: {
          feedbackId: feedbackId,
          userId: +userId,
        },
      });

      if (affectedCount === 0) {
        return reject(
          new Error('No feedback found or user does not have permission')
        );
      }

      // Then fetch the updated record to return it (MySQL doesn't support returning)
      const updatedFeedback = await Feedback.findOne({
        where: {
          feedbackId: feedbackId,
        },
      });

      if (!updatedFeedback) {
        return reject(new Error('Failed to retrieve updated feedback'));
      }

      resolve(updatedFeedback.get({ plain: true }));
    } catch (error) {
      reject(error);
    }
  });

export const archiveAll = ({ userId, pollId, accountName = null }) =>
  new Promise((resolve, reject) => {
    getFeedback.list(
      {
        pollId,
        order: 'latest',
        limit: -1,
        userId,
        properties: {},
      },
      async (err, data) => {
        if (err) {
          return reject(err);
        }

        if (!data || !data.length) {
          return resolve({
            state: 'noFeedback',
          });
        }

        try {
          await Promise.all(
            data.map((item) => state(userId, item.feedbackId, 'archived'))
          );

          if (accountName) {
            clients.broadcast('/user', accountName, 'feedback', {
              delta: true,
              set: [{ action: 'reset' }],
            });
          }

          resolve({
            state: 'processing',
          });
        } catch (error) {
          reject(error);
        }
      }
    );
  });
