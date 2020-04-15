import connection from '../../modules/DDBConnection';

const getResults = function(pollId, cb) {
  const params = {
    TableName: 'analytics-option-source',
    Key: {
      pollId,
    },
  };

  connection.get(params, (err, data) => {
    if (err) {
      console.log(err);
    } else {
      cb(data);
    }
  });
};

const getAsyncResults = async (pollId) =>
  connection.get({
    TableName: 'analytics-option-source',
    Key: {
      pollId,
    },
  }).promise();

const sumVoteCount = function(options) {
  let sum = 0;
  for (const key in options) {
    if (options.hasOwnProperty(key) && !isNaN(parseInt(options[key]))) {
      sum += options[key];
    }
  }
  return sum;
};

const collectAnswers = function(data) {
  const answers = {};
  if(data && data.Overall) {
    for (const key in data.Overall) {
      if(!data.Overall.hasOwnProperty(key)) continue;
      answers[key] = data.Overall[key];
    }
  }
  return answers;
};

const getPercentList = function(answers) {
  let actualPercentages = {},
    runningTotals = {},
    roundedPercentages = {},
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

  connection.query(paramsVote, (err, data) => {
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

const calcVotePercentages = (votes, getSum) => {
  const options = collectAnswers(votes);
  const percentages = getPercentList(options);
  const response = {
    percentages
  };
  if(getSum) {
    response.total = sumVoteCount(options);
  }
  return response;
};

const getVotePercentages = (req, res) => {
  if (!req.query.id) {
    return res.status(400).json({error: 'Missing parameter'});
  }
  const getSum = typeof req.query.sum !== 'undefined' && req.query.sum === 'true';

  getResults(+req.query.id, (data) => {
    let response = calcVotePercentages(data.Item, getSum);
    if(!getSum) {
      response = response.percentages;
    }
    res.status(200).json(response);
  });
};


export default {
  getVotePercentages,
  getResults,
  getAsyncResults,
  getPercentList,
  collectAnswers,
  calcVotePercentages
};
