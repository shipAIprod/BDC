import BallotError from '../../lib/errors/BallotError';
import ddb from '../../modules/DDBConnection';
import * as analyticsLib from '../../lib/analytics';

const sumVoteCount = function(options) {
  let sum = 0;
  for (const key in options) {
    if (options.hasOwnProperty(key) && !isNaN(parseInt(options[key]))) {
      sum += options[key];
    }
  }
  return sum;
};

export const collectAnswers = function(data) {
  const answers = {};
  if (data && data.Overall) {
    for (const key in data.Overall) {
      if (!data.Overall.hasOwnProperty(key)) continue;
      answers[key] = data.Overall[key];
    }
  }
  return answers;
};

export const getPercentList = function(answers) {
  let actualPercentages = {},
    runningTotal = 0,
    previousValue = 0,
    sum = sumVoteCount(answers);

  if (sum === 0) {
    return answers;
  }

  // Get percentages
  for (const key in answers) {
    if (answers.hasOwnProperty(key)) {
      actualPercentages[key] = 100 * answers[key] / sum;
    }
  }

  // Collect running totals and round
  for (const key in actualPercentages) {
    if (actualPercentages.hasOwnProperty(key)) {
      runningTotal += actualPercentages[key];
      actualPercentages[key] = Math.round(runningTotal);
    }
  }

  // Finally, take difference between adjacent running totals to ensure a total of 100
  for (const key in actualPercentages) {
    if (actualPercentages.hasOwnProperty(key)) {
      runningTotal = actualPercentages[key];
      actualPercentages[key] -= previousValue;
      previousValue = runningTotal;
    }
  }

  return actualPercentages;
};

const getOptionsText = function(pollId, callback) {
  const optionsIds = {};
  const paramsVote = {
    TableName: 'poll',
    ProjectionExpression: 'options',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': pollId,
    },
  };

  ddb.query(paramsVote, (err, data) => {
    if (err) {
      console.error('Unable to query. Error:', JSON.stringify(err, null, 2));
    } else {
      console.log('Query succeeded.');
      const options = data.Items[0].options;
      // console.log(options);
      for (const op of options) {
        optionsIds[op.id] = op.text;
      }
      callback(optionsIds);
    }
  });
};

export const calcVotePercentages = (votes, getSum) => {
  const options = collectAnswers(votes);
  const percentages = getPercentList(options);
  const response = {
    percentages
  };
  if (getSum) {
    response.total = sumVoteCount(options);
  }
  return response;
};

export const getVotePercentages = async (req, res, next) => {
  const ERROR_ID = 'GET_VOTE_PERCENTAGES';
  try {
    const { id, sum } = req.query;
    if (!id) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Missing parameter',
        statusCode: 400
      });
    }

    const getSum = typeof sum !== 'undefined' && sum === 'true';
    const data = await analyticsLib.getResults(+id);

    let response = calcVotePercentages(data.Item, getSum);
    if (!getSum) {
      response = response.percentages;
    }

    res.json(response);
  } catch (err) {
    next(err);
  }
};
