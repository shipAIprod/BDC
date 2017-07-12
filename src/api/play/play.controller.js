import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import getPollById from '../../modules/getPollById';
import activePoll from '../poll/active';
import getVotePercentages from '../poll/votePercentages';
import submitVote from '../poll/submitVote';


let getActivePollTemplate = (pollId, clb) => {
  PollSettings.findOne({where: {pollId: pollId}})
  .then(poll_setting => {
    typeof(clb) === 'function' && clb(poll_setting);
  });
};

export function activePollResultPage(req, res, next) {
  let accountName = req.params.accountName;
  let pollInfo;
  let currentActivePoll = activePoll.getActivePollByAccount(accountName, poll => {
    pollInfo = poll.dataValues;
    let templateName = getActivePollTemplate(pollInfo.id, poll_setting => {
      res.render(poll_setting.dataValues.html5TemplateName, {
        pollInfo: JSON.stringify(pollInfo),
        activePoll: currentActivePOll,
        basePath: process.env.HTTP_ROOT
      });
    });
  });
}
