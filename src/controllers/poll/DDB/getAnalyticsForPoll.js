import connection from '../../../modules/DDBConnection';

export default function(pollId, scsCallback, errCallback) {
  if (!pollId || typeof +pollId !== 'number' || !scsCallback || typeof scsCallback !== 'function') {
    return typeof errCallback === "function" && errCallback();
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
      return typeof errCallback === "function" && errCallback();
    }
    scsCallback(data.Item);
  });
}
