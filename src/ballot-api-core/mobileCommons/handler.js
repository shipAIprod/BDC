const Utils = require('../utils');
const { Op } = require('sequelize');
const Keywords = require('../../models/keywords');
const ActivePollId = require('../../models/active_poll_id');
const publishToSNS = require('../publishToSNS');
const responseAction = require('../responseAction');
const response = require('../lib/response');

const getPollsByKeyword = async (keyword) => {
  try {
    const polls = await Keywords.findAll({
      where: { keyword },
      raw: true,
    });
    return polls;
  } catch (error) {
    return null;
  }
};

const findActivePollFromList = async (polls) => {
  try {
    const pollIds = polls.map((poll) => poll.pollId);
    const activePoll = await ActivePollId.findOne({
      where: {
        pollId: {
          [Op.in]: pollIds,
        },
      },
      attributes: ['pollId'],
      raw: true,
    });
    return activePoll;
  } catch (error) {
    return null;
  }
};

const getKeywordData = async (keyword) => {
  try {
    const polls = await getPollsByKeyword(keyword);
    if (!polls || !polls.length) return null;
    const activePoll = await findActivePollFromList(polls);
    return polls.find((poll) => poll.pollId === activePoll.pollId);
  } catch (error) {
    return null;
  }
};

exports.receiveShortCodeSMS = (event, context, res) =>
  new Promise(async (resolve, reject) => {
    // @todo validate request (need to find headers sent from mobile commons
    let keyword, from;
    try {
      ({ keyword, from } = event.body);
      if (typeof from !== 'string' || typeof keyword !== 'string') {
        res.json(response.failure({ status: 400, message: 'Missing parameters' }));
        return reject('Missing parameters');
      }
    } catch (error) {
      res.json(response.failure({ status: 400, message: 'Missing parameters' }));
      return reject('Missing parameters');
    }
    try {
      keyword = keyword.toUpperCase();
      const { pollId, optionText, userId } = await getKeywordData(keyword);
      const poll = await Utils.getPollByPollId(pollId);
      if (poll) {
        let voteData = responseAction.getForTextInput(poll, {
          To: null,
          From: from,
          Body: optionText,
        });
        voteData.userId = userId;
        publishToSNS(voteData, poll, function (err) {
          if (err) {
            res.json(
              response.failure({ status: 400, message: `Could not collect the vote ${keyword}` }),
            );
            return reject(`Could not collect the vote ${keyword}`);
          }
          const responseData = {
            phoneNumber: poll.phoneNumber,
            question: poll.question,
            options: poll.options.map((option) => option.text),
            votedOption: optionText,
          };
          res.json(response.success(responseData));
          resolve(responseData);
        });
      } else {
        const errorMsg = `Could not find a poll associated with this keyword ${keyword}`;
        res.json(response.failure({ status: 400, message: errorMsg }));
        reject(errorMsg);
      }
    } catch (error) {
      const errorMsg = `Could not find a poll associated with this keyword ${keyword}`;
      res.json(response.failure({ status: 400, message: errorMsg }));
      return reject(errorMsg);
    }
  });
