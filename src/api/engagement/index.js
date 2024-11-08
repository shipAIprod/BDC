import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import controls from '../../controllers/gamification';

export const getAll = [
  checkQuery('pageNumber').isInt({ min: 1 }),
  checkQuery('limit').isInt({ min: 5, max: 50 }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        query: { pageNumber, limit, order = 'des', filter = '' }
      } = req;

      const filters = filter.split(',');

      // Obtain all poll groups for the user
      let pollGroups = (await pollGroupLib.getAll({
        userId,
        pageNumber: 1,
        limit: 999999
      })).map((item) => ({
        label: item.label,
        id: item.pollGroupId,
        dateModified: item.dateModified,
        type: 'pollgroup',
        data: item
      }));

      // Obtain all polls for the user
      let polls = (await pollLib.get.paginatedList({
        userId,
        product: 'engage',
        page: 1,
        limit: 999999
      })).map((item) => ({
        label: item.poll_questions[0].question,
        id: item.id,
        dateModified: item.updatedAt,
        type: 'poll',
        data: item,
      }));

      // Apply filters to the results
      if (filters.includes('active')) {
        const { dataValues: { pollGroups: activePollGroups } } = await controls.getSettings(userId);

        // Filter active poll groups
        pollGroups = pollGroups.filter((engagement) =>
          activePollGroups.includes(engagement.id)
        );

        // Filter active polls
        polls = polls.filter((poll) => poll.data.isActive);
      }

      if (filters.includes('qa')) {
        polls = polls.filter((poll) => poll.data.type === 'qa');
      }

      if (filters.includes('poll')) {
        polls = polls.filter((poll) => poll.data.type === 'poll');
      }

      if (filters.includes('SMS')) {
        polls.forEach(poll => {
        });

        polls = polls.filter((poll) =>
          poll.data.poll_setting && poll.data.poll_setting.smsEnabled === true);
      }

      if (filters.includes('whitelistId')) {
        pollGroups = pollGroups.filter((engagement) =>
          engagement.data.whitelistId && engagement.data.whitelistId !== null
        );

      }


      // Sort and paginate results
      const result = [...pollGroups, ...polls].sort((a, b) => (
        order === 'des'
          ? new Date(b.dateModified) - new Date(a.dateModified)
          : new Date(a.dateModified) - new Date(b.dateModified)
      ));
      const startIndex = (pageNumber - 1) * limit;
      res.send({
        itemTotal: result.length,
        data: result.slice(startIndex, startIndex + limit)
      });
    } catch (e) {
      next(e);
    }
  }
];
