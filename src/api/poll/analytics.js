import connection from '../../modules/DDBConnection';

let getPollFromDDB = (req, res) => {
  if (!req.params.id) {
    return res.status(400).json({error: 'Missing parameter'});
  }
  let params = {
    Key: {
      pollId: +req.params.id,
    },
    TableName: 'analytics-option-source'
  };
  connection.get(params, (err, data) => {
    if (err) {
      console.log(err);
      return res.status(400).json({error: 'failed to get analytics data'});
    }

    res.send(data.Item);
  });
};

export default [getPollFromDDB];
