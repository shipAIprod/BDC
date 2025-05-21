const Utils = require('../utils');
const docClient = require('../lib/ddb');
const publishToSNS = require('../publishToSNS');
const responseAction = require('../responseAction');


const getPollsByKeyword = async (keyword) => {
  try {
    const params = {
      TableName: 'keyword',
      KeyConditionExpression: 'keyword = :keyword',
      ExpressionAttributeValues: {
        ':keyword': keyword
      }
    };
    const data = await docClient.query(params).promise();
    return (data || {}).Items;
  } catch (error) {
    return null;
  }
};

const findActivePollFromList = async (polls) => {
  try {
    const attributeValues = {};
    polls.forEach((item, index) => attributeValues[`:poll${index}`] =  item.pollId);

    const activePoll = await docClient.scan({
      TableName: 'active-poll-ids',
      FilterExpression: `pollId IN ( ${Object.keys(attributeValues).join(',')} )`,
      ProjectionExpression: 'pollId',
      ExpressionAttributeValues: attributeValues
    }).promise();

    return (activePoll || {}).Items[0];
  } catch (error) {
    return null;
  }
};

const getKeywordData = async (keyword) => {
  try {
    const polls = await getPollsByKeyword(keyword);
    if (!polls || !polls.length) return null;
    const activePoll = await findActivePollFromList(polls);
    return polls.find(poll => poll.pollId === activePoll.pollId);
  } catch (error) {
    return null;
  }
};

exports.receiveShortCodeSMS  = (event, context) =>
  new Promise(async (resolve, reject) => {
    // @todo validate request (need to find headers sent from mobile commons
    let keyword, from;
    try {
      ({ keyword, from } = event.body);
      if (typeof from !== 'string' || typeof keyword !== 'string') {
        reject('Missing parameters');
      }
    } catch (error) {
      return reject('Missing parameters');
    }
    try {
      keyword = keyword.toUpperCase();
      const { pollId, optionText, userId } = await getKeywordData(keyword);
      const poll = await Utils.getPollByPollId(pollId);
      if (poll) {
        let voteData = responseAction.getForTextInput(poll, { To: null, From: from, Body: optionText });
        voteData.userId = userId;
        publishToSNS(voteData, poll, function (err) {
          if (err) return reject(`Could not collect the vote ${keyword}`);
          resolve({
            phoneNumber: poll.phoneNumber,
            question: poll.question,
            options: poll.options.map(option => option.text),
            votedOption: optionText
          });
        });
      } else {
        reject(`Could not find a poll associated with this keyword ${keyword}`);
      }
    } catch (error) {
      return reject(`Could not find a poll associated with this keyword ${keyword}`);
    }
  });
