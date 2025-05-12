import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import gamificationControls from '../../controllers/gamification';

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

      // Parallel fetch of active poll groups, poll groups and polls
      const [
        { dataValues: { pollGroups: activePollGroups } },
        pollGroups,
        polls
      ] = await Promise.all([
        gamificationControls.getSettings(userId),
        pollGroupLib.getAll({
          userId,
          pageNumber: 1,
          limit: 999999
        }),
        pollLib.get.paginatedList({
          userId,
          product: 'engage',
          page: 1,
          limit: 999999,
          attributes: ['id', 'updatedAt', 'isActive', 'position', 'poll_questions.question']
        })
      ]);

      // Transform data
      let result = [
        ...pollGroups.map((item) => ({
          label: item.label,
          id: item.pollGroupId,
          dateModified: item.dateModified,
          type: 'pollgroup',
          data: item
        })),
        ...polls.map((item) => ({
          label: item.label || item.poll_questions[0].question,
          id: item.id,
          dateModified: item.updatedAt,
          position: item.position,
          type: 'poll',
          data: item,
        }))
      ];

      // Apply filters
      if (filters.includes('Live')) {
        result = result.filter((item) => item.type === 'poll');
      } else if (filters.includes('Standard')) {
        result = result.filter((item) => item.type === 'pollgroup');
      }

      if (filters.includes('Active')) {
        result = result.filter((item) => {
          return item.type === 'pollgroup' ? activePollGroups.includes(item.id) : item.data.isActive;
        });
      } else if (filters.includes('Inactive')) {
        result = result.filter((item) => {
          return item.type === 'pollgroup' ? !activePollGroups.includes(item.id) : !item.data.isActive;
        });
      }

      // Sort
      if (!filters.includes('Live')) {
        result = result.sort((a, b) => (
          order === 'des'
            ? new Date(b.dateModified) - new Date(a.dateModified)
            : new Date(a.dateModified) - new Date(b.dateModified)
        ));
      }

      // Apply pagination
      const startIndex = (pageNumber - 1) * limit;
      const endIndex = startIndex + parseInt(limit, 10);
      const paginatedResult = result.slice(startIndex, endIndex);

      res.send({
        itemTotal: result.length,
        data: paginatedResult
      });
    } catch (e) {
      next(e);
    }
  }
];
