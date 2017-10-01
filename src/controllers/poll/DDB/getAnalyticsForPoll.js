import connection from '../../../modules/DDBConnection';

export default function(pollId, successCallback, errorCallback) {
  if (!pollId || isNaN(Number(pollId)) || typeof successCallback !== 'function') {
    return typeof errorCallback === "function" && errorCallback();
  }

  const params = {
    Key: {
      pollId: +pollId,
    },
    TableName: 'analytics-option-source'
  };
  connection.get(params, (err, data) => {
    if (err) {
      console.log(err);
      return typeof errorCallback === "function" && errorCallback();
    }
    successCallback(data.Item);
  });
}
