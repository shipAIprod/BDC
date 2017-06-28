import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import apigClientFactory from 'aws-api-gateway-client';
import AWS from 'aws-sdk';

const docClient = new AWS.DynamoDB.DocumentClient({region: 'us-east-1'});

let optionId;
let submitVote = (req, res) => {
  const paramsVote = {
    TableName: "poll",
    ProjectionExpression: "options",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": +req.body.id
    }
  };

  docClient.query(paramsVote, function(err, data) {
    if (err) {
      console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
    } else {
      console.log("Query succeeded.");
      const options = data.Items[0].options;
      for(let op of options) {
        if(op.text == req.body.lbl.trim()) {
          optionId = op.id;
  let config = {
    invokeUrl: 'https://03wetccoy7.execute-api.us-east-1.amazonaws.com',
    accessKey: 'AKIAITU7HKFBILIGMX2A',
    secretKey: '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',
  };
  let apigClient = apigClientFactory.newClient(config);
  let params = {};
  let pathTemplate = '/dev/api/receiveWebVote';
  let method = 'POST';
  let body = {
    //Here should be data received after submit
    "pollId": +req.body.id,
    "optionId": optionId,
    "source": "HTML5",
    "type": "Vote"
  };
  let additionalParams = {};
  apigClient.invokeApi(params, pathTemplate, method, additionalParams, body)
  .then((result) => {
    console.log("success");
    res.status(200).end();
  }).catch( (result) => {
    res.status(400).json({'error': result.code});
  });
        }
      }
    }
  });


};

export default submitVote;
