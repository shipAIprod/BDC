import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import apigClientFactory from 'aws-api-gateway-client';
import AWS from 'aws-sdk';
import config from '../../config/environment';

const docClient = new AWS.DynamoDB.DocumentClient({region: config.SERVERLESS_REGION});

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
    invokeUrl: process.env.AWS_API_GW_CTRL_API_URL,
    accessKey: process.env.AWS_API_GW_ACCESS_KEY,
    secretKey: process.env.AWS_API_GW_ACCESS_SECRET,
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
