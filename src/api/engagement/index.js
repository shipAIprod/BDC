import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import gamificationControls from '../../controllers/gamification';

export const getAll = [
  checkQuery('pageNumber').isInt({ min: 1 }),
  checkQuery('limit').isInt({ min: 5, max: 50 }),
  checkQuery('folderId').optional().isString(),
  checkQuery('includeAllFolders').optional().isIn(['true', 'false', '1', '0']),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        query: {
          pageNumber,
          limit,
          order = 'des',
          filter = '',
          folderId = '',
          includeAllFolders = '',
        }
      } = req;

      const shouldIncludeAllFolders = includeAllFolders === 'true'
        || includeAllFolders === '1'
        || includeAllFolders === true;

      const filterMap = {
        Live: 'Live',
        Standard: 'Standard',
        Active: 'Active',
        Inactive: 'Inactive',
        SMS: 'SMS',
        Web: 'Web',
        Facebook: 'Facebook',
        Twitter: 'Twitter',
      };

      const filters = filter ? filter.split(',') : [];
      const typeFilters = filters.filter((f) => ['Live', 'Standard'].includes(f));
      const statusFilters = filters.filter((f) => ['Active', 'Inactive'].includes(f));
      const votingFilters = filters.filter((f) => ['SMS', 'Web', 'Facebook', 'Twitter'].includes(f));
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

      // Calculate vote counts for poll groups
      // Collect all poll IDs from all poll groups
      // Ensure pollIds is always an array (fallback to polls array if pollIds is missing)
      const allPollGroupPollIds = pollGroups
        .flatMap((group) => {
          // Use pollIds if available, otherwise extract from polls array
          if (group.pollIds && group.pollIds.length > 0) {
            return group.pollIds;
          }
          // Fallback: extract poll IDs from polls array if pollIds is not set
          if (group.polls && Array.isArray(group.polls)) {
            return group.polls.map((poll) => poll.id).filter((id) => id != null);
          }
          return [];
        })
        .filter((id) => id != null);

      const pollIdsInPollGroups = new Set(allPollGroupPollIds);

      const getGroupPollIds = (group) => {
        if (group.pollIds && group.pollIds.length > 0) {
          return group.pollIds;
        }
        if (group.polls && Array.isArray(group.polls)) {
          return group.polls.map((poll) => poll.id).filter((id) => id != null);
        }
        return [];
      };

      // Get vote counts for all polls in poll groups
      const pollGroupVoteCounts = {};
      const pollGroupParticipantCounts = {};
      if (allPollGroupPollIds.length > 0) {
        const percentages = await pollLib.get.batchGetVotePercentages(allPollGroupPollIds);
        const voteCounts = pollLib.get.calculateVoteCounts(percentages);
        const participantsByPollId = await pollLib.get.getUniqueParticipantIdsByPollIds(
          allPollGroupPollIds
        );

        // Map vote counts back to poll groups
        pollGroups.forEach((group) => {
          const groupPollIds = getGroupPollIds(group);
          const groupVoteCount = groupPollIds.reduce((sum, pollId) => {
            const voteCount = voteCounts[pollId] || 0;
            return sum + voteCount;
          }, 0);
          const uniqueParticipants = new Set();
          groupPollIds.forEach((pollId) => {
            (participantsByPollId[pollId] || []).forEach((participantId) => {
              uniqueParticipants.add(participantId);
            });
          });
          pollGroupVoteCounts[group.pollGroupId] = groupVoteCount;
          pollGroupParticipantCounts[group.pollGroupId] = uniqueParticipants.size;
        });
      }

      const standalonePolls = polls.filter((item) => !pollIdsInPollGroups.has(item.id));

      // Transform data
      let result = [
        ...pollGroups.map((item) => ({
          label: item.label,
          id: item.pollGroupId,
          dateModified: item.dateModified,
          type: 'pollgroup',
          data: {
            ...item,
            voteCount: pollGroupVoteCounts[item.pollGroupId] || 0,
            participantCount: pollGroupParticipantCounts[item.pollGroupId] || 0
          },
          position: item.polls && item.polls.length ? item.polls[0].position : null
        })),
        ...standalonePolls.map((item) => ({
          label: item.label || item.poll_questions[0].question,
          id: item.id,
          dateModified: item.updatedAt,
          position: item.position,
          type: 'poll',
          data: item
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

      const filtersMapped = {
        Live: (item) => item.type === 'poll',
        Standard: (item) => item.type === 'pollgroup',
        Active: (item) => (item.type === 'pollgroup'
          ? activePollGroups.includes(item.id)
          : item.data.isActive),
        Inactive: (item) => (item.type === 'pollgroup'
          ? !activePollGroups.includes(item.id)
          : !item.data.isActive),
        SMS: (item) => item.type === 'poll' && item.data.poll_setting && item.data.poll_setting.smsEnabled,
        Web: (item) => item.type === 'poll' && item.data.poll_setting && item.data.poll_setting.WEBVotingEnabled,
        Facebook: (item) => item.type === 'poll' && item.data.poll_setting && item.data.poll_setting.facebookEnabled,
        Twitter: (item) => item.type === 'poll' && item.data.poll_setting && item.data.poll_setting.twitterEnabled,
      };

      let filteredResults = result;

      if (typeFilters.length) {
        filteredResults = filteredResults.filter((item) =>
          typeFilters.some((filterName) => filtersMapped[filterName](item)));
      }

      if (statusFilters.length) {
        filteredResults = filteredResults.filter((item) =>
          statusFilters.some((filterName) => filtersMapped[filterName](item)));
      }

      if (votingFilters.length) {
        filteredResults = filteredResults.filter((item) =>
          votingFilters.some((filterName) => filtersMapped[filterName](item)));
      }

      if (folderId) {
        filteredResults = filteredResults.filter((item) => item.data.folderId === folderId);
      } else if (!shouldIncludeAllFolders) {
        filteredResults = filteredResults.filter((item) => !item.data.folderId);
      }

      // Sort
      // Algorithm complexity: O(n log n)
      if (!typeFilters.includes('Live')) {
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
