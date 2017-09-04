import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import activePoll from '../poll/active';
import getVotePercentages from '../poll/votePercentages';

export function activePollResultPage(req, res, next) {
  let accountName = req.params.accountName;
  let currentActivePoll = activePoll.getActivePollByAccount(accountName, poll => {
    if (!poll ||
        !poll.poll_setting.WEBVotingEnabled ||
        !poll.poll_setting.WEBTemplateName) {
      return res.status(404).send('You either do not have an active poll, or your poll is not web-enabled.').end();
    }

    res.render(poll.poll_setting.WEBTemplateName, {
      pollInfo: JSON.stringify(poll),
      activePoll: currentActivePoll,
      basePath: process.env.API_ROOT,
      voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
      embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
    });
  });
}
