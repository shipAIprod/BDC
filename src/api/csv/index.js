import * as scheduledTasksLib from '../../lib/scheduledTasks';
import * as pollLib from '../../lib/poll';
import * as csvLib from '../../ballot-api-core/lib/csv';

/**
 * Request CSV export via email
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const requestCSV = async (req, res, next) => {
  try {
    const { type } = req.body;
    if (['OE', 'POLL', 'RANKING'].includes(type)) {
      const {
        poll_questions: [{ question: text, poll_options: pollOptions }],
        poll_setting: { WEBVotingEnabled },
        whitelistId
      } = await pollLib.get.byId(req.body.payload.pollId);
      if (!WEBVotingEnabled) {
        req.body.payload = { ...req.body.payload, ...{ question: text, options: pollOptions }, whitelistId };
      } else {
        // Asegurar que whitelistId se mantenga en el payload incluso cuando WEBVotingEnabled es true
        req.body.payload = { ...req.body.payload, whitelistId };
      }
    }
    const task = await scheduledTasksLib.createTask(req.body);
    await csvLib.processTask(task);
    res.status(201).send(task);
  } catch (err) {
    next(err);
  }
};
