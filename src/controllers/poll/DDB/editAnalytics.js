import connection from '../../../modules/DDBConnection';
import clients from '../../../api/event/clients';
import votePercentages from '../../../api/poll/votePercentages';

/**
 * Edit analytics data in DDB
 * @param poll
 * @param callback
 */
export default (poll, optionsToResetVotes, callback) => {
  let options = poll.poll_questions[0].poll_options;
  let pollId = poll.id;
  let paramsSources = {
    Item: {
      pollId: pollId,
    },
    TableName: 'analytics-option-source',
  };

  let insertIntoAnalytics = (paramsSources) => {
    connection.put(paramsSources, (err, data) => {
      if (err) {
        console.log("error when putting data into Analytics_option_source table", err);
        callback(true);
      } else if (data) {
        informClientsOfResultsReset();
        callback(false);
      } else {
        callback(true);
      }
    });
  };

  let informClientsOfResultsReset = () => {
    clients.broadcast('/poll', pollId, 'results', {
      delta: false,
      set: votePercentages.getPercentList(votePercentages.collectAnswers(paramsSources.Item))
    });
  };

  let modifyExistingAnalytics = () => {
    getExistingAnalytics((err, analyticsData) => {
      if (err) {
        return callback(true);
      }
      for (let i in options) {
        if (optionsToResetVotes.TW.indexOf(options[i].id) !== -1) {
          analyticsData['id' + options[i].id].Overall -= analyticsData['id' + options[i].id].TW;
          analyticsData['id' + options[i].id].TW = 0;
        }
        if (optionsToResetVotes.FB === 'all') {
          analyticsData['id' + options[i].id].Overall -= analyticsData['id' + options[i].id].FB;
          analyticsData['id' + options[i].id].FB = 0;
        }
        paramsSources.Item['id' + options[i].id] = (analyticsData && analyticsData['id' + options[i].id]) || {
          Overall: 0,
          FB: 0,
          TW: 0,
          SMS: 0,
          CMS: 0,
          WEB: 0
        };
      }
      insertIntoAnalytics(paramsSources);
    });
  };

  let addNewAnalytics = () => {
    for (let i in options) {
      paramsSources.Item['id' + options[i].id] = {
        Overall: 0,
        FB: 0,
        TW: 0,
        SMS: 0,
        CMS: 0,
        WEB: 0
      };
    }
    insertIntoAnalytics(paramsSources);
  };

  let getExistingAnalytics = (cb) => {
    connection.get({
      TableName: 'analytics-option-source',
      Key: {
        pollId,
      },
    }, (err, data) => {
      if (err) {
        return cb(true);
      }
      cb(null, data.Item);
    });
  };

  if (optionsToResetVotes === 'all') {
    addNewAnalytics();
  } else {
    modifyExistingAnalytics();
  }

};
