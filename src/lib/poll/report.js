import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import * as EmailController from "../../api/email/email.controller";
import json2csv from 'json2csv';
import VotePercentages from "../../api/poll/votePercentages";
const { Op } = require("sequelize");

const getVotes = (pollId) => {
  const votes = { SMS: 0, WEB: 0, Overall: 0 };
  const collectVotes = (data, key) => {
    for (const item in data) {
      if (!data.hasOwnProperty(item)) continue;
      votes[key] += data[item];
    }
  };
  return new Promise((resolve, reject) => {
    if (!pollId) return reject();
    VotePercentages.getResults(pollId, (data) => { // analyticsLib.getResults()
      for (const key of Object.keys(votes)) {
        if (!data || !data.Item || !data.Item[key]) continue;
        collectVotes(data.Item[key], key);
      }
      resolve(votes);
    });
  });
};

const getAllPollsCreatedAfter = async (dateCreated) => {
  const userPolls = await User.findAll({
    include: [{
      model: Poll,
      where: {
        createdAt: {
          [Op.gt]: dateCreated
        },
        isDeleted: 0
      },
      include: [{model: PollQuestion, include: PollOption}, PollSetting],
      order: [['position']]
    }]
  });
  return Promise.all(userPolls.map(item =>
      item.polls.map(async poll => ({
        email: item.email,
        accountName: item.accountName,
        name: item.name,
        type: poll.type,
        createdAt: poll.createdAt,
        questions: poll.poll_questions[0].question,
        answers: poll.poll_questions[0].poll_options.map(option => option.optionText),
        votes: await getVotes(poll.id)
      }))
  ).reduce((result, innerArr) => [...result, ...innerArr], []));
};

const generateCSVFile = (polls) => {
  const fields = [{
    label: 'Email',
    value: 'email'
  }, {
    label: 'Poll Type',
    value: 'type'
  },
  {
    label: 'Created Date',
    value: 'createdAt'
  },
  {
    label: 'Poll Question',
    value: 'questions'
  },
  {
    label: 'Poll Answers',
    value: 'answers'
  },
  {
    label: 'Poll Votes',
    value: 'votes'
  }];
  const json2csvParser = new json2csv.Parser({ fields });
  return json2csvParser.parse(polls);
};

const sendEmailWithPollList = (csv, period) =>
  EmailController.sendEmail({
    subject: `Polls created during the last ${period}`,
    body: `New polls from the last ${period}`,
    email: process.env.marketingMail,
    attachment: {
      data: csv,
      type: 'text/csv',
    }
  }, function() {});

export const sendReport = async (period='week') => {
  let periodInMilliseconds = 7 * 24 * 60 * 60 * 1000; // 7 days
  if (period === 'month') {
    periodInMilliseconds = 30 * 24 * 60 * 60 * 1000;
  }
  try {
    const createdAfterDate = new Date(Date.now() - periodInMilliseconds);
    const polls = await getAllPollsCreatedAfter(createdAfterDate);
    const csv = await generateCSVFile(polls);
    await sendEmailWithPollList(csv, period);
    return polls;
  } catch (error) {
    console.log('error', error)
  }
};
