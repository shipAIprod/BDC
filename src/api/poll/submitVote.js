import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import apigClientFactory from 'aws-api-gateway-client';
import AWS from 'aws-sdk';
import config from '../../config/environment';

const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.SERVERLESS_REGION });

let optionId;
let submitVote = (req, res) => {
  const paramsVote = {
    TableName: "poll",
    ProjectionExpression: "options",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": +req.body.pollId
    }
  };

  docClient.query(paramsVote, function(err, data) {
    if (err) {
      console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
      return res.status(500);
    }
    console.log("Query succeeded.");
    const options = data.Items[0].options;
    let foundMatch = false;
    if(!options.length) {
      return res.status(400).json({'error': 'no options found'});
    }
    for (let op of options) {
      if (parseInt(op.id) === parseInt(req.body.id)) {
        optionId = op.id;
        let config = {
          invokeUrl: process.env.AWS_API_GW_CTRL_API_URL,
          accessKey: process.env.AWS_API_GW_ACCESS_KEY,
          secretKey: process.env.AWS_API_GW_ACCESS_SECRET,
        };
        let apigClient = apigClientFactory.newClient(config);
        let params = {};
        let pathTemplate = '/' + process.env.AWS_SERVERLESS_STAGE + '/api/receiveWebVote'; // TODO: Change to receiveCMSVote once serverless lambda function renamed
        let method = 'POST';
        let body = {
          "pollId": +req.body.pollId,
          "optionId": +optionId,
          "source": "WEB",
          "type": ["Vote"]
        };
        let additionalParams = {};
        apigClient.invokeApi(params, pathTemplate, method, additionalParams, body)
        .then(result => {
          console.log("success");
          res.status(200).end();
        }).catch(result => {
          console.log("failed to submit vote");
          res.status(400);
        });
        foundMatch = true;
        break;
      }
    }
    if(!foundMatch) {
      return res.status(400).end({'error': 'no matching option'});
    }
  });


};

export default submitVote;
