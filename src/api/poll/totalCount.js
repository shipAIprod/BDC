import Poll from '../../models/poll';
import PollSetting from '../../models/poll_settings';
import PollQuestion from '../../models/poll_question';

let getPollTotalCount = (req, res) => {
  const pollSettingsWhere = {id: {$gt: 0}};
  const { filter, question } = req.query;
  if (filter) {
    const allowedFilterValues = ['facebookEnabled', 'twitterEnabled', 'WEBVotingEnabled', 'smsEnabled', 'scheduled'];
    for (let i = 0; i < filter.length; i++) {
      if (-1 !== allowedFilterValues.indexOf(filter[i])) {
        pollSettingsWhere[filter[i]] = 1;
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
    }, {
      model: PollQuestion,
      where: {
        question: question ? {
          $like: `%${question}%`
        } : {
          $ne: null
        }
      },
    }],
    order: [
      ['position', 'ASC']
    ],
  }).then(count => {
    res.status(200).json({ count });
  });
};

export default getPollTotalCount;
