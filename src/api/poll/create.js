import createPoll from '../../controllers/poll/create';
import PollSettings from '../../models/poll_settings';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/insertAnalytics';
import createFBPoll from '../../controllers/facebook/createPoll';
import getPoll from '../../controllers/poll/getPoll';
import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import responseController from '../../controllers/responseLimit';

let checkIfActivePollExist = (req, res, next) => {
  if (!req.body.isActive) {
    next();
    return;
  }
  let userId = req.user.id;
  getPoll.getActive(userId, poll => {
    if (poll) {
      update.updateByKeyValues(poll.id, userId, ['isActive'], [false], () => {
        PollSettings.update({scheduled: false}, {where: {pollId: poll.id}})
        .then(data => {
          removePollDDB(poll.id, false, (err) => {
            if(err) {
              return res.status(400).json({ error: 'data was not removed from DDB'});
            }
            next();
          });
        })
        .catch(err => {
          return res.status(400).json({error: err});
        });
      }, (error) => {
        return res.status(400).json({error});
      });
    } else {
      next();
    }
  });
};

let createPollInMedias = (req, res, next) => {
  if(!req.body.sources || !Object.keys(req.body.sources).length) {
    return res.status(400).json({ error: 'Missing parameter: you should choose at least one source'});
  }
  if(req.body.sources.FB && req.body.FB.type === 'hashtag') {
    createFBPoll(req.user.id, req.body, err => {
      if(err) {
        return res.status(400);
      }
      next();
    });
    return;
  }
  if (req.body.sources.TW) {
    return;
    // create twitter post here
  }

  next();
};

let insertIntoRDS = (req, res, next) => {
  createPoll.insertPoll(req.user.id, req.body, (err, pollId) => {
    if(err) {
      return res.status(400).json({ error: 'failed to insert poll'});
    }
    req.body.pollId = pollId;
    createPoll.insertPollQuestion(req.body, (err, questionId) => {
      if(err) {
        return res.status(400).json({ error: 'failed to insert question'});
      }
      req.body.questionId = questionId;
      createPoll.bulkInsertOptions(req.body, (err) => {
        if (err) {
          return res.status(400).json({ error: 'failed to insert options'});
        }
        if(typeof req.body.WEB !== 'undefined' &&
           typeof req.body.WEB.correctOptionId !== 'undefined') {
          updateCorrectOptionId(req, (err) => {
            if(err) {
              return res.status(400).json({ error: 'failed to get options'});
            }
            insertPollSettings(req, res, next);
          });
        } else {
          insertPollSettings(req, res, next);
        }
      });
    });
  });
};

let insertPollSettings = (req, res, next) => {
  createPoll.insertPollSettings(req.body, () => {
    next();
  });
};

let updateCorrectOptionId = (req, clb) => {
  getPoll.getPollOptionsByQuestionId(req.body.questionId, (err, options) => {
    if (err) {
      return clb(err);
    }
    let setOptionId = false;
    options.forEach(option => {
      if(!setOptionId && option.optionText === req.body.WEB.correctOptionId) {
        req.body.WEB.correctOptionId = option.id;
        setOptionId = true;
      }
    });
    clb(null);
  });
};

let insertIntoDDB = (req, res) => {
  getPoll.getPollByPollIdAndUserId(req.body.pollId, req.user.id, poll => {
    insertAnalytics(poll, (err) => {
      if(err) {
        return res.status(400);
      }

      insertDataIntoDDB(poll, req.user, !!req.body.isActive, (err) => {
        if(err) {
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



export default {
  insertIntoDDB,
  createPoll: function() {
    return [responseController.checkResponseLimit(), checkIfActivePollExist, createPollInMedias, insertIntoRDS, insertIntoDDB];
  },
};
