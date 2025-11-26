import AnalyticsOptionSource from '../../models/analytics_option_source';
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

    const createAnalyticsData = () => ({
      pollId,
      Overall: {},
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {},
    });

    const insertIntoAnalytics = async (analyticsData) => {
      await AnalyticsOptionSource.create(analyticsData);
      informClientsOfResults(analyticsData);
    };

    const informClientsOfResults = (analyticsData) => {
      clients.broadcast('/poll', pollId, 'results', {
        delta: false,
        set: pollApi.votePercentages.calcVotePercentages(analyticsData, true),
      });
    };

    const modifyExistingAnalytics = async () => {
      try {
        const analyticsData = await getExistingAnalytics();
        const updatedData = createAnalyticsData();

        for (let i in options) {
          if (optionsToResetVotes.TW.indexOf(options[i].id) !== -1) {
            analyticsData.Overall['id' + options[i].id] -=
              analyticsData.TW['id' + options[i].id];
            analyticsData.TW['id' + options[i].id] = 0;
          }
          if (optionsToResetVotes.FB === 'all') {
            analyticsData.Overall['id' + options[i].id] -=
              analyticsData.FB['id' + options[i].id];
            analyticsData.FB['id' + options[i].id] = 0;
          }

          updatedData.Overall['id' + options[i].id] =
            (analyticsData && analyticsData.Overall['id' + options[i].id]) || 0;
          updatedData.FB['id' + options[i].id] =
            (analyticsData && analyticsData.FB['id' + options[i].id]) || 0;
          updatedData.TW['id' + options[i].id] =
            (analyticsData && analyticsData.TW['id' + options[i].id]) || 0;
          updatedData.SMS['id' + options[i].id] =
            (analyticsData && analyticsData.SMS['id' + options[i].id]) || 0;
          updatedData.CMS['id' + options[i].id] =
            (analyticsData && analyticsData.CMS['id' + options[i].id]) || 0;
          updatedData.WEB['id' + options[i].id] =
            (analyticsData && analyticsData.WEB['id' + options[i].id]) || 0;
        }

        await AnalyticsOptionSource.update(updatedData, {
          where: { pollId },
        });

        return informClientsOfResults(updatedData);
      } catch (err) {
        throw new BallotError({
          id: 'MODIFY_EXISTING_ANALYTICS',
          message: err,
        });
      }
    };

    const addNewAnalytics = async () => {
      // delete all analytics for the poll before adding new ones
      await AnalyticsOptionSource.destroy({
        where: { pollId },
      });

      const analyticsData = createAnalyticsData();

      for (const option of options) {
        const votes = seedVotes ? seedVotes.WEB() : 0;
        analyticsData.Overall['id' + option.id] = votes;
        analyticsData.FB['id' + option.id] = 0;
        analyticsData.TW['id' + option.id] = 0;
        analyticsData.SMS['id' + option.id] = 0;
        analyticsData.CMS['id' + option.id] = 0;
        analyticsData.WEB['id' + option.id] = votes;
      }
      return insertIntoAnalytics(analyticsData);
    };

    const getExistingAnalytics = async () => {
      const result = await AnalyticsOptionSource.findOne({
        where: { pollId },
      });
      return result ? result.get({ plain: true }) : null;
    };

    return optionsToResetVotes === 'all'
      ? await addNewAnalytics()
      : modifyExistingAnalytics();
  } catch (err) {
    throw new BallotError({ id: 'EDIT_ANALYTICS', message: err });
  }
};

export const getResults = async (pollId) => {
  try {
    const result = await AnalyticsOptionSource.findOne({
      where: { pollId },
    });
    return { Item: result ? result.get({ plain: true }) : null };
  } catch (err) {
    throw new BallotError({ id: 'GET_RESULTS', message: err });
  }
};
