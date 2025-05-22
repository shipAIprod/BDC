const AWS = require('aws-sdk');

const docClient = require('./lib/ddb');
const period = 20; // the period of calling the next update in seconds;
let scanCount = 0;

let finalCLB, lastTime = false;

module.exports.handler = (event, context, callback) => {
  finalCLB = callback;
  callScanPeriodically();
};

let callScanPeriodically = () => {
  if (++scanCount < 3) {
    setTimeout(callScanPeriodically, period * 1000);
  } else {
    lastTime = true;
  }
  scanForPolls();
};

let scanForPolls = (ExclusiveStartKey) => {
  let params = {
    TableName: 'active-poll-ids',
  };
  if (ExclusiveStartKey) {
    params.ExclusiveStartKey = ExclusiveStartKey;
  }
  docClient.scan(params, function(err, data) {
    if (err) {
      scanForPolls(ExclusiveStartKey);
      console.log('err', err);
      return;
    } else if (data.LastEvaluatedKey) {
      scanForPolls(data.LastEvaluatedKey);
    }
    callForMedias(data.Items);
  });
};

let callForMedias = (items) => {
  if (items && items.length) {
    let item;
    for (let index in items) {
      item = items[index];
      console.log(item.FB);
      if (item.FB) {
        publishToSNS(JSON.stringify({pollId: item.pollId, type: 'FBPullerTrigger'}), function() {
          console.log('fb sns push sent');
        });
      }
    }
    if (lastTime) {
      console.log('<<<<<<< the triggering media SNS is finished');
      finalCLB(null);
    }
  }
};

function publishToSNS(data, clb) {
  const sns = new AWS.SNS();
  const dataObj = JSON.parse(data);
  console.log('sending push', data);
  const params = {
    Message: data,
    TopicArn: `arn:aws:sns:${process.env.AWS_REGION_ID}:${process.env.AWS_ACCOUNT_ID}:${dataObj.type}`,
  };

  sns.publish(params, (error, data) => {
    if (error) {
      console.error(error);
      return;
    } else {
      console.log('push sent');
      console.log(data);
    }
    typeof(clb) === 'function' && clb();
  });
}
