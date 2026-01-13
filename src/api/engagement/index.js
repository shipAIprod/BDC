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

      const filterMap = {
        Live: 'Live',
        Standard: 'Standard',
        Active: 'Active',
        Inactive: 'Inactive'
      };

      const filters = filter ? filter.split(',') : [];
      const filterMapped = filters.map((f) => filterMap[f]).filter(Boolean);
      const searchTerms = filters.filter((f) => !filterMap[f]);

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
          data: item,
          position: item.polls && item.polls.length ? item.polls[0].position : null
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

      // Apply search
      if (searchTerms.length > 0) {
        result = result.filter((item) => {
          const label = item.label ? item.label.toString().toLowerCase() : '';
          return searchTerms.some((searchTerm) => 
            label.includes(searchTerm.toLowerCase())
          );
        });
      }

      // Apply filters
      let filteredResults = [];

      if (filterMapped.length > 0) {
        const filtersMapped = {
          'Live': (item) => item.type === 'poll',
          'Standard': (item) => item.type === 'pollgroup',
          'Active': (item) => item.type === 'pollgroup' ? activePollGroups.includes(item.id) : item.data.isActive,
          'Inactive': (item) => item.type === 'pollgroup' ? !activePollGroups.includes(item.id) : !item.data.isActive
        };

        filteredResults = result.filter((item) =>
          filterMapped.some((filterName) => {
            const filterFn = filtersMapped[filterName];
            return filterFn && filterFn(item);
          })
        );
      } else {
        filteredResults = result;
      }

      // Sort
      // Algorithm complexity: O(n log n)
      if (!filterMapped.includes('Live')) {
        filteredResults.sort((a, b) => (
          order === 'des'
            ? new Date(b.dateModified) - new Date(a.dateModified)
            : new Date(a.dateModified) - new Date(b.dateModified)
        ));
      }

      // Apply pagination
      const startIndex = (pageNumber - 1) * limit;
      const endIndex = startIndex + parseInt(limit, 10);
      const paginatedResult = filteredResults.slice(startIndex, endIndex);

      res.send({
        itemTotal: filteredResults.length,
        data: paginatedResult
      });
    } catch (e) {
      next(e);
    }
  }
];
