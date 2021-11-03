import { parseAsync } from 'json2csv';

import * as pollsLib from '../../lib/polls';
import * as gamifiedPollsLib from '../../lib/gamification/poll';

export const allPollsGamificationResultsCSV = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    const voterInfo = {};
    const logs = [];
    const polls = {};
    const headers = ['email', 'question', 'optionText', 'dateTime'];
    (await pollsLib.getAllPolls({ userId }))
    .forEach(({ id, question, options }) => {
      polls[id] = {
        question,
        options
      };
    });

    const pollIds = Object.keys(polls);

    while (pollIds.length) {
      const chunks = await Promise.all(
        pollIds.splice(0, 20).map(gamifiedPollsLib.getVoteLogs)
      );

      for (const chunk of chunks) {
        logs.push(...chunk);
      }
    }

    for (const row of logs) {
      if (!row.voterId || voterInfo[row.voterId]) continue;
      voterInfo[row.voterId] = await gamifiedPollsLib.getVoterInfo(row.voterId);
    }

    const csvRows = [];
    for (const voterId in voterInfo) {
      if (!voterInfo[voterId]) continue;
      const voterResponses = logs.filter((log) =>
        log.voterId === voterId
      );
      voterResponses.forEach((log) => {
        log.optionText = (polls[log.pollId].options.find(({ id }) =>
          id === log.optionId
        ) || {}).text;
        if (!log.optionText) return;
        log.question = polls[log.pollId].question;
        log.userId = voterId;
        log.email = voterInfo[voterId].email;
      });
      csvRows.push(...voterResponses);
    }
    const csv = await parseAsync(csvRows, {
      fields: headers
    });
    res.attachment(`All-polls-vote-logs-${new Date().toLocaleString()}.csv`);
    res.send(csv);
  } catch (e) {
    next(e);
  }
};