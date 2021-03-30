import connection from '../../../modules/DDBConnection';


/**
 * Insert analytics data into DDB, if the poll already exist in the db it will be reseted
 * @param poll
 * @param callback
 */

// @todo: move this to api
export default (req, res) => {
  res.send({});
  scanForPolls();
};


function scanForPolls (ExclusiveStartKey) {
  let params = {
    TableName: 'poll'
  };
  if (ExclusiveStartKey) {
    params.ExclusiveStartKey = ExclusiveStartKey;
  }
  console.log('scanForPolls params', params);
  connection.scan(params, function(err, data) {
    if (err) {
      console.log('err', err);
      return;
    } else if (data.LastEvaluatedKey) {
      scanForPolls(data.LastEvaluatedKey);
    }
    console.log(data.Items.length);
    addGeneralLimits(data.Items);
  });
}

function addGeneralLimits (items) {
  if (items && items.length) {
    let item;
    for(let index in items) {
      item = items[index];
      console.log('----------- item.generalLimit ', item.generalLimit);
      if(!item.generalLimit) {
        let params = {
          TableName: "poll",
          Key: {
            pollId: item.pollId
          },
          UpdateExpression: "set generalLimit = :limit",
          ExpressionAttributeValues: {
            ":limit": -1
          },
          ReturnValues: "ALL_NEW"
        };

        console.log(params);

        connection.update(params, (err, data) => {
          console.log('err - ', err);
          console.log('data - ', data);
        });

      }
    }
  }

}


