import ddb from '../../modules/DDBConnection';
import clients from '../../api/event/clients';

import * as pollApi from '../../api/poll';
import BallotError from '../errors/BallotError';

export const edit = async ({ poll, optionsToResetVotes, seedVotes }) => {
  try {
    if (!poll || !poll.poll_questions || !poll.poll_questions[0]) {
      return false;
    }
    const {
      id: pollId,
      poll_questions: [{ poll_options: options }],
    } = poll;
    const paramsSources = {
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

    const insertIntoAnalytics = async (paramsSources) => {
      await ddb.put(paramsSources).promise();
      informClientsOfResults();
    };

    const informClientsOfResults = () => {
      clients.broadcast('/poll', pollId, 'results', {
        delta: false,
        set: pollApi.votePercentages.calcVotePercentages(paramsSources.Item, true)
      });
    };

    const modifyExistingAnalytics = async () => {
      try {
        const analyticsData = await getExistingAnalytics();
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

        return insertIntoAnalytics(paramsSources);
      } catch (err) {
        throw new BallotError({ id: 'MODIFY_EXISTING_ANALYTICS', message: err });
      }
    };

    const addNewAnalytics = () => {
      for (const option of options) {
        const votes = seedVotes ? seedVotes.WEB() : 0;
        paramsSources.Item.Overall['id' + option.id] = votes;
        paramsSources.Item.FB['id' + option.id] = 0;
        paramsSources.Item.TW['id' + option.id] = 0;
        paramsSources.Item.SMS['id' + option.id] = 0;
        paramsSources.Item.CMS['id' + option.id] = 0;
        paramsSources.Item.WEB['id' + option.id] = votes;
      }
      return insertIntoAnalytics(paramsSources);
    };

    const getExistingAnalytics = () => {
      return ddb
          .get({
            TableName: 'analytics-option-source',
            Key: {
              pollId,
            },
          })
          .promise()
          .then((data) => data.Item);
    };

    return optionsToResetVotes === 'all'
        ? addNewAnalytics()
        : modifyExistingAnalytics();
  } catch (e) {
    throw new BallotError({ id: 'EDIT_ANALYTICS', message: err });
  }
};

export const getResults = async (pollId) => {
  try {
    return await ddb.get({
      TableName: 'analytics-option-source',
      Key: {
        pollId,
      },
    }).promise();
  } catch (err) {
    throw new BallotError({ id: 'GET_RESULTS', message: err });
  }
};
