import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import insertDataIntoDDB from '../../modules/insertPolIntoDDB';
import getPollById from '../../modules/getPollById';
import getActivePoll from '../../controllers/poll/getActive';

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

  update.updateByKeyValues(pollId, userId, ['isDeleted'], [true],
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

  getActivePoll(userId, poll => {
    if (poll) {
      return res.status(400).json({ error: 'You already have an active poll, please stop it and try to activate this again'});
    }

    update.updateByKeyValues(pollId, userId, ['isActive'], [true],
      () => {
        getPollById(req.body.pollId, req.user.id, poll => {
          insertDataIntoDDB(poll, req.user, () => {
            res.send({});
          });
        }, () => {
          return res.status(400).json({ error: 'data was not removed from DDB'});
        });

      }, (error) => {
        return res.status(400).json({ error});
      });
  });



};

export default  {
  stop,
  remove,
  activate
};
