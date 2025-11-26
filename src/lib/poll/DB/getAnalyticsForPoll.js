import AnalyticsOptionSource from '../../../models/analytics_option_source';

export default function (pollId, successCallback, errorCallback) {
  if (
    !pollId ||
    isNaN(Number(pollId)) ||
    typeof successCallback !== 'function'
  ) {
    return typeof errorCallback === 'function' && errorCallback();
  }

  AnalyticsOptionSource.findOne({
    where: {
      pollId: +pollId,
    },
  })
    .then((data) => {
      successCallback(data ? data.get({ plain: true }) : null);
    })
    .catch((err) => {
      console.log(err);
      return typeof errorCallback === 'function' && errorCallback();
    });
}
