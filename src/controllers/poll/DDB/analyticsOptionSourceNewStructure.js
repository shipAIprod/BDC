import connection from '../../../modules/DDBConnection';
const async = require('async');

const DDBBatchLimit = 25;
const tableName = 'analytics-option-source';
const analytics = [];

/**
 * Modify the table structure of analytics-option-source for all existing tables
 * @param poll
 * @param callback
 */
export default (req, res) => {
  scanForPolls();
  res.send({});
};

function scanForPolls(ExclusiveStartKey) {
  let params = {
    TableName: tableName
  };
  if (ExclusiveStartKey) {
    params.ExclusiveStartKey = ExclusiveStartKey;
  }
  connection.scan(params, function(err, data) {
    if (err) {
      console.log('err', err);
      return;
    } else if (data.LastEvaluatedKey) {
      scanForPolls(data.LastEvaluatedKey);
    }
    console.log(data.Items.length);
    injest(data.Items);
  });
}

function injest(items) {
  if (!items || !items.length) return;
  var newItem;
  for (let i = 0; i < items.length; ++i) {
    newItem = modifyItemStructure(items[i]);
    if(!newItem) continue;
    analytics.push(newItem);
  }
}

function modifyItemStructure(item) {
  const newItem = {
    PutRequest: {
      Item: {
        pollId: 0,
        Overall: {},
        FB: {},
        TW: {},
        SMS: {},
        CMS: {},
        WEB: {}
      }
    }
  };
  for (let id in item) {
    if (!item.hasOwnProperty(id)) continue;
    if (id !== 'pollId' && !id.match(/id\d+/)) return null;
    if (id === 'pollId') {
      newItem.PutRequest.Item.pollId = item[id];
    } else {
      newItem.PutRequest.Item.Overall[id] = item[id].Overall;
      newItem.PutRequest.Item.FB[id] = item[id].FB;
      newItem.PutRequest.Item.TW[id] = item[id].TW;
      newItem.PutRequest.Item.SMS[id] = item[id].SMS;
      newItem.PutRequest.Item.CMS[id] = item[id].CMS;
      newItem.PutRequest.Item.WEB[id] = item[id].WEB;
    }
  }
  return newItem;
}

function executePut(batches, table) {
  let executions = [];
  const params = {
    RequestItems: {}
  };

  for (let i = 0; i < batches.length; i++) {
    executions.push((cb) => {
      params.RequestItems[table] = batches.pop();
      connection.batchWrite(params, (err, data) => {
        if (err) {
          return cb(err);
        }
        cb(false);
      });
    });
  }

  async.parallel(executions, (err, results) => {
    console.log('Saving analytics error status', err);
  });
}

function batchPut() {
  if (!analytics.length) return;
  var batches = [];
  while (analytics.length) {
    batches.push(analytics.splice(0, DDBBatchLimit));
  }
  executePut(batches, tableName);
}

setInterval(batchPut, 1000);
