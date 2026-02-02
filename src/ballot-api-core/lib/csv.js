import moment from 'moment-timezone';
import Pubnub from './pubnub';
import BallotError from './BallotError';
import database from '../../lib/database';
import * as feedbackLib from './feedback';
import * as featureLib from './feature';
import emailLib from './providers/email';
import * as userLib from './user';
import * as pollLib from './poll';
import * as analyticsLib from './analyticsOptionSource';
import * as webPollLib from './webPoll';
import * as gameVoter from '../controllers/game/voter';
import * as voterLib from '../lib/voter';
import * as chatLib from '../lib/chat';
import ScheduledTask from '../../models/scheduled_tasks';
import PollVoter from '../../models/poll_voter';

const TASK_TYPE = {
  AUDIENCE_QA: 'AUDIENCE_QA',
  POLL: 'POLL',
  LEADERBOARD: 'LEADERBOARD',
  VOTE_LOGS: 'VOTE_LOGS',
  OE: 'OE',
  CHAT: 'CHAT',
  RANKING: 'RANKING',
};

const TABLES = {
  SCHEDULED_TASKS: 'scheduled-tasks',
  POLL_VOTERS: 'poll-voters',
};

/**
 * @typedef {'AUDIENCE_QA'|'POLL'|'LEADERBOARD'|'VOTE_LOGS'} TaskType
 */

/**
 * @typedef {Object} Task
 * @property {String} taskId
 * @property {TaskType} type
 * @property {String} email
 * @property {*} payload
 * @property {Boolean} isProcessed
 * @property {Number} createdAt
 * @property {Number} processedAt
 */

/**
 * @typedef {Object} PollVoter
 * @property {String} voteId
 * @property {String} voterId
 * @property {String} source
 * @property {Number} pollId
 * @property {String} optionId
 * @property {Number} isAnonymous
 * @property {String} dateTime
 * @property {String} optionText
 */

/**
 * Get unprocessed tasks
 * @returns {Promise<Task[]>}
 */
const getAvailableTasks = async () => {
  try {
    const data = await ScheduledTask.findAll({
      where: {
        isProcessed: 0,
      },
      raw: true,
    });

    return data || [];
  } catch (err) {
    throw new BallotError({ message: err, id: 'GET_AVAILABLE_TASKS' });
  }
};

const getCSVBuilder = (headers = [], splitter = ',') => {
  const wrapString = (str = '') => `"${str}"`;
  let csv = headers.join(splitter);

  return {
    addLine(values = []) {
      if (headers.length > values.length) {
        values.push(...new Array(headers.length - values.length).fill(''));
      }
      const textLine = values.map(wrapString).join(splitter);
      csv += `\n${textLine}`;
      return this;
    },
    getCSV() {
      return csv.trim();
    },
  };
};

/**
 * Get Audience Q&A CSV
 * @param {Object} params
 * @param {Number} params.userId
 * @param {String} params.timezone
 * @param {String} params.from
 * @param {String} params.to
 * @returns {Promise<String>}
 */
const getAudienceQACSV = async ({ userId, timezone, from, to }) => {
  try {
    const features = await featureLib.getByUserId(userId);
    const [feedbacks, archivedFeedbacks] = await Promise.all([
      feedbackLib.list({
        userId,
        properties: {
          type: 'audienceQa',
        },
      }),
      feedbackLib.list({
        userId,
        properties: {
          selected: 'archived',
          type: 'audienceQa',
        },
      }),
    ]);

    feedbacks.push(...archivedFeedbacks);

    if (features.profanityFilterEnabled) {
      const profaneFeedbacks = await feedbackLib.list({
        userId,
        properties: {
          selected: 'profane',
          type: 'audienceQa',
        },
      });

      feedbacks.push(
        ...profaneFeedbacks.map((feedback) => ({
          ...feedback,
          message: `${feedback.message} (Filtered)`,
        })),
      );
    }

    const headers = [
      'Ask question',
      'Respondent\'s name',
      'Email',
      'Delivery Time',
      'Social upvotes (number of upvotes)',
      'State',
      'Reply',
      'Reply Time',
    ];
    const builder = getCSVBuilder(headers);

    const getState = (state) => (state === 'starred' ? 'approved' : state);

    for (const feedback of feedbacks) {
      const {
        feedbackId,
        message,
        authorName,
        authorEmail,
        receivedTimeStamp,
        voteCount,
        state,
        hasReply,
      } = feedback;

      if (
        (from ? receivedTimeStamp >= new Date(from).getTime() : true) &&
        (to ? receivedTimeStamp <= new Date(to).getTime() : true)
      ) {
        const votingDate = timezone
          ? moment.tz(receivedTimeStamp, timezone).toLocaleString()
          : moment(receivedTimeStamp).toLocaleString();
        const dataRow = [
          message,
          authorName,
          authorEmail || '',
          votingDate,
          voteCount,
          getState(state),
        ];

        if (hasReply) {
          const [reply] = await feedbackLib.getRepliesForFeedback(feedbackId);
          if (reply) {
            const replyTime = timezone
              ? moment.tz(reply.receivedTimeStamp, timezone).toLocaleString()
              : moment(reply.receivedTimeStamp).toLocaleString();
            dataRow.push(reply.message, replyTime);
          }
        }
        builder.addLine(dataRow);
      }
    }

    return builder.getCSV();
  } catch (err) {
    throw new BallotError({ message: err, id: 'GET_AUDIENCE_QA_CSV' });
  }
};

/**
 * Get chat csv
 * @param {Object} params
 * @param {String} params.channel
 * @param {String} params.accountName
 * @returns {Promise<string>}
 */
const getChatCSV = async ({ channel, accountName }) => {
  const pubnub = Pubnub();
  const headers = [
    'date',
    'type',
    'text',
    'attachment',
    'senderId',
    'senderName',
    'senderEmail',
    'senderRole',
    'senderAvatar',
    'senderExternalId',
  ];
  const csvBuilder = getCSVBuilder(headers);
  const [users, messages] = await Promise.all([
    chatLib.getAllUsers(accountName),
    chatLib.getChannelMessages(channel),
  ]);

  messages.forEach(({ timetoken, entry, meta }) => {
    const { senderUuid: senderId } = meta;
    const sender = users.find(({ userId }) => senderId === userId);

    const date = moment(timetoken / 10000).format('MM/DD/YYYY h:mm:ss a');
    const senderName = sender && sender.name ? sender.name : '';
    const senderEmail = sender && sender.email ? sender.email : '';
    const senderRole = sender && sender.sponsor ? 'Sponsor' : 'Guest';
    const senderAvatar = sender && sender.avatar ? sender.avatar : '';
    const senderExternalId = sender && sender.externalId ? sender.externalId : '';
    const type = entry.file ? 'attachment' : 'message';
    const text = entry.file ? entry.message.text : entry.text;
    const attachment = entry.file
      ? pubnub.getFileUrl({ channel, id: entry.file.id, name: entry.file.name })
      : '';

    csvBuilder.addLine([
      date,
      type,
      text,
      attachment,
      senderId,
      senderName,
      senderEmail,
      senderRole,
      senderAvatar,
      senderExternalId,
    ]);
  });

  return csvBuilder.getCSV();
};

/**
 * Get poll voters by pollId
 * @param {Number} pollId
 * @param {String} source
 * @returns {Promise<PollVoter[]>}
 */
const getVotersByPollId = async (pollId, source) => {
  try {
    const data = await PollVoter.findAll({
      where: {
        pollId: +pollId,
        source: source,
      },
      raw: true,
    });
    return data || [];
  } catch (err) {
    throw new BallotError({ id: 'VOTERS_BY_POLL_ID', message: err });
  }
};

const getFormattedDateTime = (date = new Date()) => {
  return moment(date).tz('America/New_York').format('LL HH:mm');
};

/**
 * Get poll CSV
 * @param {Object} params
 * @param {Number} params.pollId
 * @param {Number} params.userId
 * @param {String} params.source
 * @param {String} params.question
 * @param {Array} params.options
 * @returns {Promise<String>}
 */
const getPollCSV = async ({ userId, pollId, question: questionText, options, whitelistId }) => {
  const [isEnterprise, SMSVoters, WEBVoters, _analytics] = await Promise.all([
    userLib.isEnterprise(userId),
    getVotersByPollId(pollId, 'SMS'),
    getVotersByPollId(pollId, 'WEB'),
    analyticsLib.getByPollIdFromPollVoters(pollId),
  ]);

  const poll = options
    ? {
        questions: [
          {
            text: questionText,
            options,
          },
        ],
      }
    : await webPollLib.getByPollId(pollId);

  const [question] = poll.questions;
  const optionsMap = question.options.reduce(
    (map, option) => ({
      ...map,
      [option.id]: option.text || option.optionText,
    }),
    {},
  );

  const { analytics, headers: _headers } = analyticsLib.processAnalytics(_analytics, optionsMap);

  const analyticData = isEnterprise
    ? analytics.map(({ FB, ...analytic }) => analytic)
    : analytics.map(({ TW, FB, ...analytic }) => analytic);

  const headers = isEnterprise
    ? _headers.filter((header) => !['FB'].includes(header))
    : _headers.filter((header) => !['TW', 'FB'].includes(header));

  const csvBuilder = getCSVBuilder();

  csvBuilder.addLine(['Poll Results']);
  csvBuilder.addLine(['Question:', question.text || '']);
  csvBuilder.addLine(headers);

  analyticData
    .map((analytic) => headers.reduce((row, header) => [...row, analytic[header]], []))
    .forEach(csvBuilder.addLine);

  csvBuilder.addLine([
    ...headers.map((fieldName) => {
      switch (fieldName) {
        case 'Percent':
          return '100%';
        case 'Option Text':
          return 'Cumulative Figures';
        default:
          return analyticData.reduce((sum, row) => sum + row[fieldName], 0).toString();
      }
    }),
  ]);

  if (SMSVoters.length || WEBVoters.length) {
    csvBuilder.addLine(['']);
    csvBuilder.addLine(['Participant Data']);
    if (SMSVoters.length) {
      csvBuilder.addLine(['Note: These are the phone numbers of those who participated through SMS']);
      csvBuilder.addLine(['Option Voted For', 'Participant Phone Number', 'Submission Date']);
      SMSVoters
        .map((v) => [
          optionsMap[v.optionId] ? `${optionsMap[v.optionId]}` : `Response ${v.optionText}`,
          v.isAnonymous ? 'Anonymous' : v.voterId,
          getFormattedDateTime(new Date(v.dateTime)).replace(',', ''),
        ])
        .forEach(csvBuilder.addLine);
    }
    if (WEBVoters.length && whitelistId) {
      csvBuilder.addLine(['Note: These are the emails of those who participated through WEB']);
      csvBuilder.addLine(['Option Voted For', 'Participant Email', 'Submission Date']);

      // Get unique voter IDs (excluding anonymous voters)
      const voterIds = [...new Set(WEBVoters.filter((v) => !v.isAnonymous).map((v) => v.voterId))];

      // Fetch voter information from AuthenticationUser
      let voterInfoMap = {};
      if (voterIds.length > 0) {
        const voters = await voterLib.getVotersByIds(voterIds);
        voterInfoMap = voters.reduce((map, voter) => {
          map[voter.userId] = voter;
          return map;
        }, {});
      }

      WEBVoters
        .map((v) => {
          const voterInfo = voterInfoMap[v.voterId];
          return [
            `Response ${optionsMap[v.optionId]}`,
            v.isAnonymous ? 'Anonymous' : (voterInfo ? voterInfo.email || 'N/A' : 'N/A'),
            getFormattedDateTime(new Date(v.dateTime)).replace(',', ''),
          ];
        })
        .forEach(csvBuilder.addLine);
    }
  }

  return csvBuilder.getCSV();
};

/**
 * Get leaderboard csv
 * @param {Object} params
 * @param {Number} params.userId
 * @param {Number} params.limit
 * @returns {Promise<String>}
 */
const getLeaderboardCSV = async ({ userId, limit = 5 }) => {
  const { accountName } = await userLib.getById(userId);
  const voters = await gameVoter.getAll(accountName, true);
  const csvBuilder = getCSVBuilder(['Name', 'Email', 'Points', 'Opt-In']);

  let i = 0;
  while (i < limit && i < voters.length) {
    const { name, email, points, optIn } = voters[i];
    csvBuilder.addLine([name, email, points, optIn]);
    i++;
  }

  return csvBuilder.getCSV();
};

/**
 * All polls gamification results
 * @param {Object} params
 * @param {Number} params.userId
 * @returns {Promise<String>}
 */
const getVoteLogs = async ({ userId }) => {
  const [user, webPolls] = await Promise.all([
    userLib.getById(userId),
    pollLib.getWebPollsByUserId(userId),
  ]);

  const pollVoters = await voterLib.getVotersByAccountName(user.accountName);

  const voterByVoterId = pollVoters.reduce(
    (res, voter) => ({
      ...res,
      [voter.userId]: voter,
    }),
    {},
  );

  const csvBuilder = getCSVBuilder(['email', 'question', 'optionText', 'dateTime']);

  for (const webPoll of webPolls) {
    const [webPollVoters, smsPollVoters, pollFeedbacks] = await Promise.all([
      getVotersByPollId(webPoll.pollId, 'WEB'),
      getVotersByPollId(webPoll.pollId, 'SMS'),
      feedbackLib.getFeedbacksByPollId(webPoll.pollId),
    ]);

    const voters = [...webPollVoters, ...smsPollVoters];

    const [question] = webPoll.questions;
    const questionText = question ? question.text : '';
    const questionOptions = question ? question.options : [];

    // Process votes
    for (const voter of voters) {
      let option = {text: ''};

      // For ranking polls, require rankingData; for others, require optionId
      if (webPoll['poll.type'] === 'ranking') {
        if (!voter.rankingData) continue;

        option.text = voter.rankingData.map((rankedOption) => {
          const questionOption = questionOptions.find((qo) => qo.id === rankedOption.optionId);
          return questionOption ? {text: questionOption.text, order: rankedOption.order} : '';
        }).sort((a, b) => a.order - b.order).map((rankedOption) => rankedOption.text).join(', ');
      } else {
        if (!voter.optionId) continue;

        option = questionOptions.find((qo) => qo.id === voter.optionId);
      }

      if (!option) continue;

      const userIdentity = voterByVoterId[voter.voterId]
        ? voterByVoterId[voter.voterId].email
        : 'Anonymous';

      csvBuilder.addLine([userIdentity, questionText, option.text, voter.dateTime]);
    }

    // Process feedbacks
    for (const feedback of pollFeedbacks) {
      const userIdentity = voterByVoterId[feedback.author]
        ? voterByVoterId[feedback.author].email
        : feedback.authorEmail || 'Anonymous';

      const feedbackMessage = feedback.message || '';
      const feedbackDateTime = feedback.receivedTimeStamp;

      csvBuilder.addLine([userIdentity, questionText, feedbackMessage, feedbackDateTime]);
    }
  }

  return csvBuilder.getCSV();
};

/**
 * Get OE/WC csv
 * @param {Object} params
 * @param {Number} params.pollId
 * @param {String} params.question
 * @param {Array} params.options
 * @returns {Promise<String>}
 */
const getOeWcCSV = async ({ pollId, question, options }) => {
  const headers = ['Question', 'Message', 'Author', 'DateTime', 'State', 'Source'];
  const [feedbacks] = await Promise.all([feedbackLib.getFeedbacksByPollId(pollId)]);

  const csvBuilder = getCSVBuilder(headers);
  for (const {
    isAnonymous,
    accountIdType,
    author,
    authorEmail,
    message,
    receivedTimeStamp,
    state,
    source,
  } of feedbacks) {
    const feedbackAuthor = isAnonymous
      ? 'Anonymous'
      : accountIdType === 'phoneNumber'
      ? author
      : (authorEmail || 'Web User');

    const feedbackDate = moment(receivedTimeStamp).toLocaleString();
    csvBuilder.addLine([question, message, feedbackAuthor, feedbackDate, state, source]);
  }

  return csvBuilder.getCSV();
};

/**
 * Get ranking poll CSV with two tabs
 * @param {Object} params
 * @param {Number} params.pollId
 * @param {Number} params.userId
 * @param {String} params.question
 * @param {Array} params.options
 * @returns {Promise<String>}
 */
const getRankingCSV = async ({ userId, pollId, question: questionText, options, whitelistId }) => {
  const [pollVoters] = await Promise.all([
    PollVoter.findAll({
      where: {
        pollId,
        rankingData: { [database.Sequelize.Op.ne]: null }
      },
      order: [['dateTime', 'ASC']],
      raw: true
    })
  ]);

  const poll = options
    ? {
        questions: [
          {
            text: questionText,
            options,
          },
        ],
      }
    : await webPollLib.getByPollId(pollId);

  const [question] = poll.questions;
  const optionsMap = question.options.reduce(
    (map, option) => ({
      ...map,
      [option.id]: option.text || option.optionText,
    }),
    {},
  );

  // Create first CSV: ranking_poll_data.csv (by options)
  const dataCsvBuilder = getCSVBuilder();
  dataCsvBuilder.addLine(['Poll Results']);
  dataCsvBuilder.addLine(['Question:', question.text || '']);
  dataCsvBuilder.addLine(['']); // Empty line for separation

  // Create headers for data CSV
  const maxRanks = question.options.length;
  const optionHeaders = ['Options'];
  for (let i = 1; i <= maxRanks; i++) {
    optionHeaders.push(`Rank_${i} Votes`);
  }
  dataCsvBuilder.addLine(optionHeaders);

  // Process option data
  question.options.forEach((option) => {
    const row = [option.text || option.optionText];

    // Initialize vote counts for each rank
    const voteCounts = {};
    for (let i = 1; i <= maxRanks; i++) {
      voteCounts[i] = 0;
    }

    // Count votes for this option at each rank
    pollVoters.forEach((voter) => {
      if (voter.rankingData && Array.isArray(voter.rankingData)) {
        voter.rankingData.forEach((rankedOption, rankIndex) => {
          if (rankedOption.optionId === option.id) {
            const rankPosition = rankIndex + 1;
            if (rankPosition <= maxRanks) {
              voteCounts[rankPosition]++;
            }
          }
        });
      }
    });

    // Add vote counts to row
    for (let i = 1; i <= maxRanks; i++) {
      row.push(voteCounts[i]);
    }

    dataCsvBuilder.addLine(row);
  });

  // Create second CSV: ranking_poll_by_participants.csv (by participants)
  const participantsCsvBuilder = getCSVBuilder();
  participantsCsvBuilder.addLine(['Poll Results']);
  participantsCsvBuilder.addLine(['Question:', question.text || '']);
  participantsCsvBuilder.addLine(['']); // Empty line for separation

  // Create headers for participants CSV
  const participantHeaders = ['Participant'];
  for (let i = 1; i <= maxRanks; i++) {
    participantHeaders.push(`Rank_${i}`);
  }
  participantsCsvBuilder.addLine(participantHeaders);

  // Process participant data
  pollVoters.forEach((voter, index) => {
    const participantId = voter.isAnonymous ? `Anonymous_${index + 1}` : voter.voterId;
    const row = [participantId];

    // Initialize all ranks as empty
    for (let i = 1; i <= maxRanks; i++) {
      row.push('');
    }

    // Fill in the actual rankings
    if (voter.rankingData && Array.isArray(voter.rankingData)) {
      voter.rankingData.forEach((rankedOption, rankIndex) => {
        const rankPosition = rankIndex + 1;
        if (rankPosition <= maxRanks) {
          row[rankPosition] = optionsMap[rankedOption.optionId] ||
            rankedOption.optionText ||
            `Option_${rankedOption.optionId}`;
        }
      });
    }

    participantsCsvBuilder.addLine(row);
  });

  // Return both CSV files
  return {
    ranking_poll_data: dataCsvBuilder.getCSV(),
    ranking_poll_by_participants: participantsCsvBuilder.getCSV()
  };
};

/**
 * Get csv for task
 * @param {Task} task
 * @returns {Promise<String>}
 */
const getCSV = (task) => {
  switch (task.type) {
    case TASK_TYPE.AUDIENCE_QA:
      return getAudienceQACSV(task.payload);
    case TASK_TYPE.POLL:
      return getPollCSV(task.payload);
    case TASK_TYPE.OE:
      return getOeWcCSV(task.payload);
    case TASK_TYPE.LEADERBOARD:
      return getLeaderboardCSV(task.payload);
    case TASK_TYPE.VOTE_LOGS:
      return getVoteLogs(task.payload);
    case TASK_TYPE.CHAT:
      return getChatCSV(task.payload);
    case TASK_TYPE.RANKING:
      return getRankingCSV(task.payload);
    default:
      throw new BallotError({
        message: `Invalid type: [${task.type}]`,
        id: 'GET_CSV',
      });
  }
};

/**
 * Mark task as complete
 * @param {String} taskId
 */
const markTaskAsComplete = async (taskId) => {
  const transaction = await database.transaction();
  try {
    await ScheduledTask.update(
      { isProcessed: 1 },
      {
        where: { taskId },
        transaction,
      },
    );

    const updatedTask = await ScheduledTask.findByPk(taskId, {
      transaction,
      raw: true,
    });

    await transaction.commit();
    return updatedTask;
  } catch (err) {
    await transaction.rollback();
    throw new BallotError({ message: err, id: 'MARK_TASK_AS_COMPLETE' });
  }
};

/**
 * Get csv for task
 * @param {Task} task
 * @returns {Promise<void>}
 */
const processTask = async (task) => {
  try {
    const csv = await getCSV(task);

    // Handle ranking polls with multiple CSV files
    if (task.type === 'RANKING' && typeof csv === 'object' && csv.ranking_poll_data && csv.ranking_poll_by_participants) {
      const timestamp = new Date().toISOString().split('T')[0];

      await emailLib.send({
        to: task.email,
        subject: `Requested data export for ${task.type}`,
        message: 'Please check attached files',
        attachments: [
          {
            data: csv.ranking_poll_data,
            type: 'text/csv',
            filename: `ranking_poll_data_${timestamp}.csv`
          },
          {
            data: csv.ranking_poll_by_participants,
            type: 'text/csv',
            filename: `ranking_poll_by_participants_${timestamp}.csv`
          }
        ],
      });
    } else {
      // Handle other CSV types with single attachment
      await emailLib.send({
        to: task.email,
        subject: `Requested data export for ${task.type}`,
        message: 'Please check attached file',
        attachment: {
          data: csv,
          type: 'text/csv',
        },
      });
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(
      `Failed to process task: [${task.taskId}]. Type: [${task.type}]. Payload: [${JSON.stringify(
        task.payload,
      )}]. Error message: [${err.message}]`,
    );
  } finally {
    await markTaskAsComplete(task.taskId);
  }
};

export { getAvailableTasks, processTask };
