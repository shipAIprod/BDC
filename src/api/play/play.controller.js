import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import activePoll from '../poll/active';
import getVotePercentages from '../poll/votePercentages';

export function activePollResultPage(req, res, next) {
  const accountName = req.params.accountName,
        activePollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

  let currentActivePoll = activePoll.getActivePollByAccount(accountName, (err, poll) => {
    const templateDescriptor = {
      pollInfo: JSON.stringify(null),
      basePath: process.env.API_ROOT,
      activePollLink: `${activePollLinkBase}${accountName}/active`,
      voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
      embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
    };
    let templateName = 'general';
    if (!err &&
        poll.poll_setting.WEBVotingEnabled &&
        poll.poll_setting.WEBTemplateName) {
      templateName = poll.poll_setting.WEBTemplateName;
      templateDescriptor.pollInfo = JSON.stringify(poll);
    }
    res.render(templateName, templateDescriptor);
  });
}
