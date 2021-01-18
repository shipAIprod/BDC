import connection from '../../../modules/DDBConnection';
import clients from '../../../api/event/clients';
import votePercentages from '../../../api/poll/votePercentages';

/**
 * Edit analytics data in DDB
 * @param poll
 * @param callback
 */
export default ({ poll, optionsToResetVotes, seedVotes }, callback) => {
  if (!poll || !poll.poll_questions || !poll.poll_questions[0]) {
    return callback(false);
  }
  let options = poll.poll_questions[0].poll_options;
  let pollId = poll.id;
  let paramsSources = {
    Item: {
      pollId: pollId,
      Overall: {},
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {}
    },
    TableName: 'analytics-option-source',
  };

  let insertIntoAnalytics = (paramsSources) => {
    connection.put(paramsSources, (err, data) => {
      if (err) {
        console.log("error when putting data into Analytics_option_source table", err);
        callback(true);
      } else if (data) {
        informClientsOfResults();
        callback(false);
      } else {
        callback(true);
      }
    });
  };

  let informClientsOfResults = () => {
    clients.broadcast('/poll', pollId, 'results', {
      delta: false,
      set: votePercentages.calcVotePercentages(paramsSources.Item, true)
    });
  };

  let modifyExistingAnalytics = () => {
    getExistingAnalytics((err, analyticsData) => {
      if (err) {
        return callback(true);
      }
      for (let i in options) {
        if (optionsToResetVotes.TW.indexOf(options[i].id) !== -1) {
          analyticsData.Overall['id' + options[i].id] -= analyticsData.TW['id' + options[i].id];
          analyticsData.TW['id' + options[i].id] = 0;
        }
        if (optionsToResetVotes.FB === 'all') {
          analyticsData.Overall['id' + options[i].id] -= analyticsData.FB['id' + options[i].id];
          analyticsData.FB['id' + options[i].id] = 0;
        }

        paramsSources.Item.Overall['id' + options[i].id] = (analyticsData && analyticsData.Overall['id' + options[i].id]) || 0;
        paramsSources.Item.FB['id' + options[i].id] = (analyticsData && analyticsData.FB['id' + options[i].id]) || 0;
        paramsSources.Item.TW['id' + options[i].id] = (analyticsData && analyticsData.TW['id' + options[i].id]) || 0;
        paramsSources.Item.SMS['id' + options[i].id] = (analyticsData && analyticsData.SMS['id' + options[i].id]) || 0;
        paramsSources.Item.CMS['id' + options[i].id] = (analyticsData && analyticsData.CMS['id' + options[i].id]) || 0;
        paramsSources.Item.WEB['id' + options[i].id] = (analyticsData && analyticsData.WEB['id' + options[i].id]) || 0;
      }
      insertIntoAnalytics(paramsSources);
    });
  };

  let addNewAnalytics = () => {
    for (const option of options) {
      const votes = seedVotes ? seedVotes.WEB() : 0;
      paramsSources.Item.Overall['id' + option.id] = votes;
      paramsSources.Item.FB['id' + option.id] = 0;
      paramsSources.Item.TW['id' + option.id] = 0;
      paramsSources.Item.SMS['id' + option.id] = 0;
      paramsSources.Item.CMS['id' + option.id] = 0;
      paramsSources.Item.WEB['id' + option.id] = votes;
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
        console.log('getExistingAnalytics: Failed to get analytics', err);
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
