import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import activePoll from '../poll/active';
import getPoll from '../../controllers/poll/getPoll';
import getVotePercentages from '../poll/votePercentages';

export function checkInputParams(req, res, next) {
  if (!Number.isNaN(Number(req.params.firstParam))) {
    // Static link -> /play/:pollId
    req.pollId = Number(req.params.firstParam);
  } else {
    // Dynamic link (active poll) /play/:accountName
    req.accountName = req.params.firstParam;
  }
  next();
}

export function getPollTemplatePage(req, res, next) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`,
        templateDescriptor = {
          pollInfo: JSON.stringify(null),
          basePath: process.env.API_ROOT,
          activePollLink: '',
          voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
          embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
        },
        renderTemplate = (err, poll) => {
          console.log('renderTemplate', poll);
          if (!err &&
            poll.poll_setting.WEBVotingEnabled &&
            poll.poll_setting.WEBTemplateName) {
            if(typeof req.pollId === 'number') {
              // Hack
              poll.isActive = true;
            }
            templateName = poll.poll_setting.WEBTemplateName;
            templateDescriptor.pollInfo = JSON.stringify(poll);
          }
          res.render(templateName, templateDescriptor);
        };
  let templateName = 'general';

  if(typeof req.pollId === 'number') {
    templateDescriptor.activePollLink = `${pollLinkBase}${req.pollId}`;
    getPoll.getPollByPollId(req.pollId, renderTemplate);
  } else if(typeof req.accountName === 'string') {
    templateDescriptor.activePollLink = `${pollLinkBase}${req.accountName}/active`;
    getPoll.getActivePollByAccount(req.accountName, renderTemplate);
  } else {
    res.status(404).end();
  }
}
export function getPollInfo(req, res, next) {
  if (req.query.templateInfo) {
    req.templateInfo = JSON.parse(req.query.templateInfo);
    req.hasPollInfo = true;
    next();
  } else {
    return res.status(400).json({error: 'no poll info!'});
  }
};

export function activePollResultPage(req, res, next) {
  const accountName = req.params.accountName,
        activePollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;
  if (req.hasPollInfo) {
    const templateDescriptor = {
      pollInfo: JSON.stringify(req.templateInfo.pollInfo),
      basePath: process.env.API_ROOT,
      activePollLink: false,
      voteLink: '',
      embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
    };
    const templateName = req.templateInfo.pollInfo.WEB.selectedTemplate;
    res.render(templateName, templateDescriptor);
  } else {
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
}
