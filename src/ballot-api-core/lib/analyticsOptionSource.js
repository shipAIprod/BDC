import { Op } from 'sequelize';
import sequelize from '../../lib/database';
import AnalyticsOptionSource from '../../models/analytics_option_source';
import PollVoter from '../../models/poll_voter';
import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import BallotError from '../lib/BallotError';

/**
 * Get analytics by pollId from poll_voters
 * @param {Number} pollId
 * @returns {Promise<Object>}
 */
export const getByPollIdFromPollVoters = async (pollId) => {
  try {
    const pollIdNum = +pollId;

    // Get poll type first to determine query strategy
    const poll = await Poll.findOne({
      where: { id: pollIdNum },
      attributes: ['id', 'type'],
      include: [{
        model: PollQuestion,
        include: [{
          model: PollOption
        }]
      }]
    });

    if (!poll) {
      throw new BallotError({
        id: 'GET_ANALYTICS_OPTION_SOURCE_BY_POLL_ID_FROM_POLL_VOTERS',
        message: 'Poll not found'
      });
    }

    const type = poll.type;

    // Build options map more efficiently
    const firstQuestion = poll.poll_questions && poll.poll_questions[0];
    const options = (firstQuestion && firstQuestion.poll_options) || [];
    const optionsIdsMap = Object.fromEntries(
      options.map((option) => [`id${option.id}`, 0])
    );


    // Initialize result structure with shared map reference (more memory efficient)
    const sourceKeys = ['Overall', 'CMS', 'FB', 'TW', 'SMS', 'WEB'];
    const result = {
      pollId: pollIdNum,
      ...Object.fromEntries(
        sourceKeys.map((key) => [key, { ...optionsIdsMap }])
      )
    };

    if (poll.type === 'ranking') {
      const voters = await PollVoter.findAll({
        where: {
          pollId: pollIdNum,
          rankingData: { [Op.ne]: null }
        },
        attributes: ['rankingData', 'source', 'voteId']
      });
      const totalVotes = type === 'ranking' ? await PollVoter.count({ where: { pollId: pollIdNum } }) : null;

      voters.forEach((voter) => {
        let rankingData = voter.rankingData;
        if (typeof rankingData === 'string') {
          try {
            rankingData = JSON.parse(rankingData);
          } catch (e) {
            console.error('getByPollIdFromPollVoters: Failed to parse rankingData JSON string:', e, voter.rankingData);
            return;
          }
        }

        // Validate rankingData structure
        if (!rankingData || !Array.isArray(rankingData)) {
          console.error('getByPollIdFromPollVoters: Invalid rankingData for voter:', voter.voteId || 'unknown', 'Type:', typeof rankingData, 'Value:', rankingData);
          return;
        }

        const pointsOptionIds = rankingData
          .map((option, idx) => {
            if (!option || typeof option !== 'object') {
              console.error(`getByPollIdFromPollVoters: Invalid option at index ${idx} in rankingData:`, option, 'Full rankingData:', JSON.stringify(rankingData));
              return null;
            }

            // Try different possible field names (case-insensitive)
            const optionId = option.optionId != null ? Number(option.optionId) :
                           (option.optionid != null ? Number(option.optionid) :
                           (option.option_id != null ? Number(option.option_id) : null));
            const points = option.points != null ? Number(option.points) : 0;

            if (optionId === null || isNaN(optionId)) {
              console.error(`getByPollIdFromPollVoters: Invalid optionId at index ${idx}:`, option, 'Full rankingData:', JSON.stringify(rankingData));
              return null;
            }

            return { optionId, points };
          })
          .filter(item => item !== null);

        if (pointsOptionIds.length === 0) {
          console.error('getByPollIdFromPollVoters: No valid options found in rankingData:', JSON.stringify(rankingData));
          return;
        }

        pointsOptionIds.forEach((pointsOptionId) => {
          const { optionId, points } = pointsOptionId;
          const optionKey = `id${optionId}`;
          result[voter.source][optionKey] = (result[voter.source][optionKey] || 0) + points;
          // Accumulate overall points
          result.Overall[optionKey] = (result.Overall[optionKey] || 0) + points;
        });
        result.totalVotes = totalVotes;
      });
    } else {
      // For regular polls, use optimized grouped query
      const queryResult = await sequelize.query(
        `SELECT source, optionId, count(*) as vote_count
         FROM poll_voters
         WHERE pollId = :pollId AND optionId IS NOT NULL
         GROUP BY source, optionId`,
        {
          replacements: { pollId: pollIdNum },
          type: sequelize.QueryTypes.SELECT
        }
      );
      // Process query results in a single pass
      queryResult.forEach((item) => {
        const optionKey = `id${item.optionId}`;
        const voteCount = +item.vote_count;

        // Set source-specific count
        if (result[item.source]) {
          result[item.source][optionKey] = voteCount;
        }

        // Accumulate overall count
        result.Overall[optionKey] = (result.Overall[optionKey] || 0) + voteCount;
      });
    }

    /*
     return formatted data like:
     {
      pollId: pollId,
      CMS: {},
      FB: {},
      Overall: {},
      SMS: {},
      TW: {},
      WEB: {},
     }
     */

    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ANALYTICS_OPTION_SOURCE_BY_POLL_ID',
      statusCode: 400,
    });
  }
};

export const getByPollId = async (pollId) => {
  try {
    const data = await AnalyticsOptionSource.findOne({
      where: { pollId: +pollId },
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ANALYTICS_OPTION_SOURCE_BY_POLL_ID',
      statusCode: 400,
    });
  }
};

export const processAnalytics = (analyticData, optionsMap) => {
  const calcPercentage = (num, overall) => {
    const percent = Math.round((num * 100) / overall);
    return percent ? percent : 0;
  };

  const { pollId, CMS, Overall, ...data } = analyticData;

  const ids = Object.keys(Overall);

  const overall = Object.values(Overall).reduce((sum, item) => sum + item, 0);

  const statsMap = ids.reduce(
    (map, id) => ({
      ...map,
      [id]: {
        FB: 0,
        SMS: 0,
        TW: 0,
        WEB: 0,
      },
    }),
    {},
  );

  const { createdAt, updatedAt, ...dataWithoutTimestamps } = data;
  for (const source in dataWithoutTimestamps) {
    for (const optionId in data[source]) {
      statsMap[optionId][source] += data[source][optionId];
    }
  }

  const analytics = Object.keys(statsMap).map((key) => {
    const analytic = statsMap[key];
    const y = Object.values(analytic).reduce((sum, item) => sum + item, 0);
    const percent = calcPercentage(y, overall);
    const optionId = +key.replace('id', '');

    return {
      ...analytic,
      Percent: `${percent}%`,
      'Option Text': optionsMap[optionId],
    };
  });

  return {
    analytics,
    headers: ['Option Text', 'WEB', 'SMS', 'TW', 'FB', 'Percent'],
  };
};
