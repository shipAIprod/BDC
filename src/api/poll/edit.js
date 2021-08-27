import update from '../../controllers/poll/update';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import getPoll from '../../controllers/poll/getPoll';
import editAnalytics from '../../controllers/poll/DDB/editAnalytics';
import responseController from '../../controllers/responseLimit';


let editPollInRDS = (req, res, next) => {
  update.updatePollType(req.user.id, req.body, (err) => {
    if (err) return res.status(400);
    update.updatePollQuestion(req.body, (err) => {
      if (err) return res.status(400);
      update.updatePollSettings(req.body, (err) => {
        if (err) return res.status(400);
        update.updateOptions(req.body, (err) => {
          next();
        });
      });
    });
  });
};

let editPollInDDB = (req, res) => {
  const { oldPoll } = req;
  getPoll.getPollByPollIdAndUserId(req.body.pollId, req.user.id, poll => {
    let optionsToResetVotes = {
      TW: [],
      FB: ''
    };
    if(req.body.sideEffects && req.body.sideEffects.length) {
      req.body.sideEffects.forEach((sideEffect) => {
        if(sideEffect === 'TWHashtagsChanged') {
          optionsToResetVotes.TW = req.body.TW.optionsToResetVotes;
        } else if(sideEffect === 'FBSelectedPostChanged') {
          optionsToResetVotes.FB = 'all';
        }
      });
    }
    editAnalytics({
      poll,
      optionsToResetVotes
    }, (err) => {
      if (err) {
        return res.status(400);
      }

      insertDataIntoDDB({
        poll,
        userData: req.user,
        makePollActive: poll.isActive,
        isNew: !oldPoll.poll_setting.WEBVotingEnabled && poll.poll_setting.WEBVotingEnabled
      }, (err) => {
        if (err) {
          return res.status(400);
        }
        res.send({pollId: req.body.pollId});
      });
    });
  }, () => {
    // Failed to get poll
    res.send({pollId: null});
  });
};


const attachOldPollStateToRequest = async (req, res, next) => {
  try {
    const poll = await getPoll.getPollByPollIdAndUserIdAsync(req.user.id, req.body.pollId);
    req.oldPoll = poll;
    next();
  } catch (err) {
    next(err);
  }
};

export default function() {
  return [responseController.checkResponseLimit(), attachOldPollStateToRequest, editPollInRDS, editPollInDDB];
}
