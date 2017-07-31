import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import config from '../../config/environment';

const AWS = require('aws-sdk');
AWS.config.update({accessKeyId: process.env.AWS_API_GW_ACCESS_KEY, secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET});
AWS.config.update({region: process.env.SERVERLESS_REGION});



let getResults = function(pollId, cb) {

  let params = {
    TableName : 'analytics-option-source',
    Key: {
      'pollId': pollId
    }
  };
  let documentClient = new AWS.DynamoDB.DocumentClient();

  documentClient.get(params, function(err, data) {
    if (err) {
      console.log(err);
    } else {
      cb(data);
    }
  });
};

let sumVoteCount = function(options) {
  let sum = 0;
  for (let key in options) {
    if (options.hasOwnProperty(key) && !isNaN(parseInt(options[key]))) {
      sum += options[key];
    }
  }
  return sum;
};

let collectAnswers = function(data) {
  let answers = {};
  for (let key in data.Item) {
    if (key !== 'pollId') {
      //console.log(data);
      answers[key] = data.Item[key].Overall;
    }
  }
  return answers;
};

let getPercentList = function(answers) {
  let actualPercentages = {},
    runningTotals = {},
    roundedPercentages = {},
    runningTotal = 0,
    previousValue = 0,
    sum = sumVoteCount(answers);

  if(sum === 0) {
    return answers;
  }

  // Get precentages
  for (let key in answers) {
    if (answers.hasOwnProperty(key)) {
      actualPercentages[key] = 100 * answers[key] / sum;
    }
  }

  // Collect running totals and round
  for (let key in actualPercentages) {
    if (actualPercentages.hasOwnProperty(key)) {
      runningTotal += actualPercentages[key];
      actualPercentages[key] = Math.round(runningTotal);
    }
  }

  // Finally, take difference between adjacent running totals to ensure a total of 100
  for (let key in actualPercentages) {
    if (actualPercentages.hasOwnProperty(key)) {
      runningTotal = actualPercentages[key];
      actualPercentages[key] -= previousValue;
      previousValue = runningTotal;
    }
  }

  return actualPercentages;
};

let getOptionsText = function(pollId, callback) {
  let optionsIds = {};
  const paramsVote = {
    TableName: "poll",
    ProjectionExpression: "options",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": pollId
    }
  };

  docClient.query(paramsVote, function(err, data) {
    if (err) {
      console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
    } else {
      console.log("Query succeeded.");
      const options = data.Items[0].options;
      //console.log(options);
      for(let op of options) {
        optionsIds[op.id] = op.text;
      }
      callback(optionsIds);
          //console.log(optionId);
    }
  });
}

let getVotePercentages = (req, res) => {
  if (!req.query.id) {
    return res.status(400).json({error: 'Missing parameter'});
  }

  getResults(+req.query.id, (data) => {
    let options = collectAnswers(data);
    res.status(200).json(getPercentList(options));
  });
};


export default {
  getVotePercentages,
  getResults,
};
