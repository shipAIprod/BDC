import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/insertAnalytics';
import getPoll from '../../controllers/poll/getPoll';

/**
 * 1. update RDS set is Active to false
 * 2. remove poll data (polls table, active poll ids table) from DDB
 * @param req
 * @param res
 */
let stop = (req, res) => {
  let pollId = req.body.pollId;
  let userId = req.user.id;

  update.updateByKeyValues(pollId, userId, ['isActive'], [false],
    () => {
      removePollDDB(pollId, () => {
        res.send();
      }, () => {
        return res.status(400).json({ error: 'data was not removed from DDB'});
      });
    }, (error) => {
      return res.status(400).json({ error});
    });
};

/**
 * 1. update RDS set is deleted to true
 * 2. remove poll data (poll table, active poll ids table) from DDB
 * @param req
 * @param res
 */
let remove = (req, res) => {
  let pollId = +req.query.pollId;
  let userId = req.user.id;
  console.log(req.query);

  update.updateByKeyValues(pollId, userId, ['isDeleted', 'isActive'], [true, false],
    () => {
      removePollDDB(pollId, () => {
        res.send();
      }, () => {
        return res.status(400).json({ error: 'data was not removed from DDB'});
      });
    }, (error) => {
      return res.status(400).json({ error});
    });
};

/**
 * 1. check if no other active poll exist
 * 2. update RDS set is Active to true
 * 3. get whole poll by id and insert the poll data into DDB
 * @param req
 * @param res
 */
let activate = (req, res) => {
  let pollId = req.body.pollId;
  let userId = req.user.id;
  let doActivate = (stoppedPollId) => {
    update.updateByKeyValues(pollId, userId, ['isActive'], [true],
      () => {
        getPoll.getPollById(req.body.pollId, req.user.id, poll => {
          insertDataIntoDDB(poll, req.user, (err) => {
            if(err) {
              return res.status(400);
            }
            res.send({stoppedPollId});
          });
        }, () => {
          return res.status(400).json({ error: 'data was not removed from DDB'});
        });

      }, (error) => {
        return res.status(400).json({ error});
      });
  };

  getPoll.getActive(userId, poll => {
    if (poll) {
      update.updateByKeyValues(poll.id, userId, ['isActive'], [false],
        () => {
          removePollDDB(poll.id, () => {
            doActivate(poll.id);
          }, () => {
            return res.status(400).json({ error: 'data was not removed from DDB'});
          });
        }, (error) => {
          return res.status(400).json({ error});
        });
    } else {
      doActivate();
    }

  });



};

let reset = (req, res) => {
  let pollId = req.body.pollId;
  if (!pollId) {
    return res.status(400).json({ error: 'missing parameter: poll id is required'});
  }
  getPoll.getPollById(pollId, req.user.id, poll => {
    insertAnalytics(poll, (err) => {
      if(err) {
        return res.status(400).json({error: 'data is not reseted'});
      }
      res.send({poll});
    });
  }, () => {
    return res.status(400).json({ error: 'data was not removed from DDB'});
  });

};

export default  {
  stop,
  remove,
  activate,
  reset
};
