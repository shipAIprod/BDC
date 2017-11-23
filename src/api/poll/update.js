import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/insertAnalytics';
import getPoll from '../../controllers/poll/getPoll';
import { getUserIdByLink } from '../../controllers/poll/presentation';
import responseController from '../../controllers/responseLimit';
import resetPollVotes from '../../controllers/poll/DDB/resetPollVotes';
import Sequelize from 'sequelize';
import User from '../../models/user';
import Plan from '../../models/plan';
import PollSettings from '../../models/poll_settings';
import hash from 'hash.js';
import tweet from '../../api/twitter/tweet';

/**
 * 1. update RDS set is Active to false
 * 2. remove poll data (polls table, active poll ids table) from DDB
 * @param req
 * @param res
 */
const stop = (req, res) => {
  const pollId = req.body.pollId;
  const userId = req.user.id;

  update.updateByKeyValues(pollId, userId, ['isActive', 'stopDate'], [false, Sequelize.fn('NOW')],
    () => {
      getPoll.getPollByPollIdAndUserId(pollId, userId, (poll) => {
        if(poll.poll_setting.scheduled) {
          PollSettings.update({scheduled: false},{where: {pollId}})
          .then(data => {
            console.log('Poll settings updated for poll ', pollId);
            console.log('returned data  ', data);
          }).catch(err => {
            console.log('error when updating poll settings scheduled', err);
          });
        }
      }, () => {
        return res.status(404).json({ error: 'Poll does not exist'});
      });
      removePollDDB(pollId, false, (err) => {
        if(err) {
          return res.status(400).json({ error: 'data was not removed from DDB'});
        }
        res.send();
      });
    }, error => res.status(400).json({ error}));
};

const stopUsingLink = (req, res) => {
  if(!req.body.pollId || !req.body.hash) {
    return res.status(400).end();
  }
  const pollId = req.body.pollId;
  const link = req.body.hash;

  getUserIdByLink(link, (err, userId) => {
    if(err) {
      return res.status(400).end();
    }
    req.user = {
      id: userId
    };
    return stop(req, res);
  });
};

/**
 * 1. update RDS set is deleted to true
 * 2. remove poll data (poll table, active poll ids table) from DDB
 * @param req
 * @param res
 */
const remove = (req, res) => {
  const pollId = +req.query.pollId;
  const userId = req.user.id;
  console.log(req.query);

  update.updateByKeyValues(pollId, userId, ['isDeleted', 'isActive'], [true, false],
    () => {
      removePollDDB(pollId, true, (err) => {
        if(err) {
          return res.status(400).json({ error: 'data was not removed from DDB'});
        }
        res.send();
      });
    }, error => res.status(400).json({ error}));
};

/**
 * 1. check if no other active poll exist
 * 2. update RDS set is Active to true
 * 3. get whole poll by id and insert the poll data into DDB
 * @param req
 * @param res
 */
const activate = (req, res, next) => {
  const pollId = req.body.pollId;
  const userId = req.user.id;
  let currentPoll;
  const canBeActivated = (callback) => {
    getPoll.getPollByPollIdAndUserId(req.body.pollId, req.user.id, (poll) => {
      if (!poll) {
        return res.status(400).json({ error: "poll doesn't exist"});
      }
      currentPoll = poll;
      User.findOne({where: {userId}}).then(user => {
        if (user.planId !== 8) {
          return callback(true);
        }
        if(currentPoll.poll_setting.smsEnabled) {
          return res.status(400).json({ error: "This poll is SMS Enabled, and you have a Web Only account. Please upgrade to re-activate this poll."});
        }
        callback(true);

      }).catch(() => res.status(400).json({ error: "user wasn't found"}));
    }, () => res.status(400).json({ error: 'data was not removed from DDB'}));
  };
  const doActivate = (stoppedPollId) => {
    update.updateByKeyValues(pollId, userId, ['isActive'], [true],
      () => {
          insertDataIntoDDB(currentPoll, req.user, true, (err) => {
            if (err) {
              return res.status(400);
            }
            req.returnData = {
              stoppedPollId
            };
            next();
          });
      }, error => res.status(400).json({ error}));
  };
  canBeActivated(() => {
    getPoll.getActive(userId, (poll) => {
      if (poll) {
        update.updateByKeyValues(poll.id, userId, ['isActive'], [false], () => {
          PollSettings.update({scheduled: false},{where: {pollId: poll.id}})
          .then(data => {
            removePollDDB(poll.id, false, (err) => {
              if(err) {
                return res.status(400).json({ error: 'data was not removed from DDB'});
              }
              doActivate(poll.id);
            });
            console.log('Poll settings updated for poll ', pollId);
            console.log('returned data  ', data);
          }).catch(err => {
            console.log('error when updating poll settings scheduled', err);
          });
        }, error => res.status(400).json({ error}));
      } else {
        doActivate();
      }
    });
  });
};

const activateWeb = (req, res) => {
  if(!req.body.pollId || typeof req.body.enable === 'undefined') {
    return res.status(400).end();
  }
  PollSettings.update({
    WEBVotingEnabled: !!req.body.enable
  }, {
    where: {
      pollId: req.body.pollId,
      WEBTemplateName: {$ne: null}
    }
  }).then(data => {
    res.send();
  }).catch(err => {
    return res.status(400).json({error: 'couldn\'t activate web voting'});
  });
};

const getActivationLink = (req, res, next) => {
  if (!req.body.pollId || !req.body.hash) {
    return res.status(400).end();
  }
  const link = req.body.hash;

  getUserIdByLink(link, (err, userId) => {
    if(err) {
      return res.status(400).end();
    }
    req.user = {
      id: userId
    };
    next();
  });
};

const reset = (req, res) => {
  const pollId = req.body.pollId;
  if (!pollId) {
    return res.status(400).json({ error: 'missing parameter: poll id is required'});
  }
  getPoll.getPollByPollIdAndUserId(pollId, req.user.id, (poll) => {
    insertAnalytics(poll, (err) => {
      if (err) {
        return res.status(400).json({error: 'data is not reseted'});
      }

      resetPollVotes(pollId, ()  => {
        res.send({poll});
      });
      // res.send({poll});
    });
  }, () => res.status(400).json({ error: 'data was not removed from DDB'}));
};

const isScheduledPollAuthTokenValid = (req, res, next) => {
  let token = hash.sha256().update(req.body.token).digest('hex');
  if (token === process.env.CRON_AUTH_TOKEN_HASH) {
    req.user = {
      id: req.body.userId
    };
    next();
  } else {
    return res.status(400).json({error: 'not permitted!'});
  }
};

function returnActivationResult(req, res) {
  const returnData = req.returnData || {};
  return res.send(returnData);
}

export default {
  stop,
  stopUsingLink,
  remove,
  activate: function() {
    return [responseController.checkResponseLimit(), activate];
  },
  activateUsingLink: function() {
    return [getActivationLink, activate, returnActivationResult]
  },
  reset,
  isScheduledPollAuthTokenValid,
  activateWeb,
  returnActivationResult
};
