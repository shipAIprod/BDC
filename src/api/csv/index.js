import * as scheduledTasksLib from '../../lib/scheduledTasks';
import * as pollLib from '../../lib/poll';

/**
 * Request CSV export via email
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const requestCSV = async (req, res, next) => {
  try {
    const {
      type
    } = req.body;
    if (['OE', 'POLL'].includes(type)) {
      const {
        poll_questions: [{
          question: text,
          poll_options: pollOptions

        }],
        poll_setting: {
          WEBVotingEnabled
        }
      } = await pollLib.get.byId(req.body.payload.pollId);
      if (!WEBVotingEnabled) {
        req.body.payload = {...req.body.payload, ...{question: text, options: pollOptions}};
      }
    }
    const task = await scheduledTasksLib.createTask(req.body);
    res.status(201).send(task);
  } catch (err) {
    next(err);
  }
};
