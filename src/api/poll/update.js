import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';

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
    })
};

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
    })
};

export default  {
  stop,
  remove
};
