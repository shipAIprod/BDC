import AnalyticsOptionSource from '../../models/analytics_option_source';
import BallotError from '../lib/BallotError';

export const getByPollId = async (pollId) => {
  try {
    const data = await AnalyticsOptionSource.findOne({
      where: { pollId: +pollId },
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ANALYTICS_OPTION_SOURCE_BY_POLL_ID',
      statusCode: 400,
    });
  }
};

export const processAnalytics = (analyticData, optionsMap) => {
  const calcPercentage = (num, overall) => {
    const percent = Math.round((num * 100) / overall);
    return percent ? percent : 0;
  };

  const { pollId, CMS, Overall, ...data } = analyticData;

  const ids = Object.keys(Overall);

  const overall = Object.values(Overall).reduce((sum, item) => sum + item, 0);

  const statsMap = ids.reduce(
    (map, id) => ({
      ...map,
      [id]: {
        FB: 0,
        SMS: 0,
        TW: 0,
        WEB: 0,
      },
    }),
    {},
  );

  const { createdAt, updatedAt, ...dataWithoutTimestamps } = data;
  for (const source in dataWithoutTimestamps) {
    for (const optionId in data[source]) {
      statsMap[optionId][source] += data[source][optionId];
    }
  }

  const analytics = Object.keys(statsMap).map((key) => {
    const analytic = statsMap[key];
    const y = Object.values(analytic).reduce((sum, item) => sum + item, 0);
    const percent = calcPercentage(y, overall);
    const optionId = +key.replace('id', '');

    return {
      ...analytic,
      Percent: `${percent}%`,
      'Option Text': optionsMap[optionId],
    };
  });

  return {
    analytics,
    headers: ['Option Text', 'WEB', 'SMS', 'TW', 'FB', 'Percent'],
  };
};
