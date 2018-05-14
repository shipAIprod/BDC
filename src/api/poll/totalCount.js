import Poll from '../../models/poll';
import PollSetting from '../../models/poll_settings';

let getPollTotalCount = (req, res) => {
  const pollSettingsWhere = {id: {$gt: 0}};
  if (req.query.filter) {
    const allowedFilterValues = ['facebookEnabled', 'twitterEnabled', 'WEBVotingEnabled', 'smsEnabled', 'scheduled'];
    for (let i = 0; i < req.query.filter.length; i++) {
      if (-1 !== allowedFilterValues.indexOf(req.query.filter[i])) {
        pollSettingsWhere[req.query.filter[i]] = 1;
      }
    }
  }
  Poll.count({
    where: {
      userId: req.user.id,
      isDeleted: false
    },
    include: [{
      model: PollSetting,
      where: pollSettingsWhere
    }],
    order: [
      ['position', 'ASC']
    ],
  }).then(count => {
    res.status(200).json({count: count});
  });
};

export default getPollTotalCount;
