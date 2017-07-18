import connection from '../../../modules/DDBConnection';


/**
 * Insert analytics data into DDB, if the poll already exist in the db it will be reseted
 * @param poll
 * @param callback
 */
export default (poll, callback) => {
  let options = poll.poll_questions[0].poll_options;
  let pollId = poll.id;
  let paramsSources = {
    Item: {
      pollId: pollId,
    },
    TableName: 'analytics-option-source',
    // ConditionExpression: "attribute_not_exists(pollId)"
  };
  // paramsArea = {
  //   Item: {
  //     poll_id: pollId,
  //   },
  //   TableName: 'Analytics_option_area'
  // };

  for(let i in options) {
    paramsSources.Item['id' + options[i].id] = {
      // paramsSources.Item[options[i]] = {
      Overall: 0,
      FB: 0,
      TW: 0,
      SMS: 0,
      WEB: 0,
      HTML5: 0
    };
    // paramsArea.Item[item.poll_option[i]] = {
    //   overall: 0
    // }
  }
  console.log(paramsSources);

  connection.put(paramsSources, (err, data) => {
    if (err) {
      console.log("error in putting data into Analytics_option_source table", err);
      callback(true);
    } else if (data) {
      // console.log(data);
      console.log('in the successful callback');
      callback(false);
    }
  });

};


