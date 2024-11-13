import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';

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

      if (filters.includes('Live')) {
        polls = polls.filter(poll => poll.type === 'poll');
        pollGroups = [];
      } else if (filters.includes('Standard')) {
        pollGroups = pollGroups.filter(group => group.type === 'pollgroup');
        polls = [];
      }

      if (filters.includes('Active')) {
        pollGroups = pollGroups.filter(group => group.data.isActive === true);
        polls = polls.filter(poll => poll.data.isActive === true);
      } else if (filters.includes('Inactive')) {
        pollGroups = pollGroups.filter(group => group.data.isActive === false);
        polls = polls.filter(poll => poll.data.isActive === false);
      }

      // Order by dateModified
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
