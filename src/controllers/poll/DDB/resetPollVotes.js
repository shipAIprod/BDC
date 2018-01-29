import connection from '../../../modules/DDBConnection';
const AWS = require('aws-sdk');

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET,
  region: process.env.SERVERLESS_REGION
});
const newConnection = new AWS.DynamoDB({apiVersion: '2012-08-10'});

/**
 * Reset votes of voters from poll-votes-logs table
 * @param pollId
 * @param callback
 */
export default (pollId, callback) => {
  var params = {
    TableName : "poll-votes-logs",
    KeyConditionExpression: "pollId = :pollId",
    // ConditionExpression: "votes <> 0", this line is not working when we use KeyConditionExpression, research for something similar
    ExpressionAttributeValues: {
      ":pollId": pollId
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
    } else {
      console.log(data.Items);
      if(data.Items.length) {
        const writeParams = {
          RequestItems: {
            "poll-votes-logs": []
          },
        };
        data.Items.forEach(function(item) {
          if (item.votes !== 0) {
            writeParams.RequestItems['poll-votes-logs'].push({
              PutRequest  : {
                Item: {
                  'pollId': {
                    "N": pollId.toString()
                  },
                  "voterId": {
                    "S": item.voterId
                  },
                  "votes": {
                    "N": "0"
                  }
                }
              }
            });
          }
        });

        if(writeParams.RequestItems['poll-votes-logs'].length) {
          console.log('batchWriteItem request ', writeParams);

          newConnection.batchWriteItem(writeParams, function(err, data) {
            console.log('batchWriteItem response ', err, data);
            callback();
          });
        }
      } else {
        callback();
      }

    }
  });
};
