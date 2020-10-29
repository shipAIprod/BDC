import * as pollsLib from '../../lib/polls';
import * as gamifiedPollsLib from '../../lib/gamification/poll';
import { parseAsync } from 'json2csv';

export const allPollsGamificationResultsCSV = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    const voterInfo = {};
    let logs = [];
    const polls = {};
    const headers = ['email', 'question', 'optionText', 'dateTime'];
    (await pollsLib.getAllPolls({ userId }))
    .forEach(({ id, question, options }) => {
      polls[id] = {
        question,
        options
      };
    });
    console.log('polls', polls);
    for (const id in polls) {
      const rows = await gamifiedPollsLib.getVoteLogs(id);
      logs = [...logs, ...rows];
    }
    console.log('logs', logs);
    for (const row of logs) {
      if (voterInfo[row.voterId]) continue;
      const {
        Item: voter
      } = await gamifiedPollsLib.getVoterInfo(row.voterId);
      voterInfo[row.voterId] = voter;
    }
    console.log('voterInfo', voterInfo);
    let csvRows = [];
    for (const voterId in voterInfo) {
      if(!voterInfo[voterId]) continue;
      let voterResponses = logs.filter((log) =>
        log.voterId === voterId
      );
      voterResponses.forEach((log) => {
        log.optionText = (pollData[log.pollId].options.find(({ id }) =>
          id === log.optionId
        ) || {}).optionText;
        if(!log.optionText) return;
        log.question = pollData[log.pollId].question;
        log.userId = voterId;
        log.email = voterInfo[voterId].email;
      });
      csvRows = [...csvRows, ...voterResponses];
    }
    console.log('csvRows', csvRows);
    const csv = await parseAsync(csvRows, {
      fields: headers
    });
    res.attachment(`All-polls-vote-logs-${new Date().toLocaleString()}.csv`);
    res.send(csv);
  } catch (e) {
    next(e);
  }
};