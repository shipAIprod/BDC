import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import getList from '../../controllers/poll/getList';

const getPollList = (req, res) => {
  if(req.query.minimal) {
    return getMinimalPollList(req, res);
  }

  getList(req.user.id, req.query.page, req.query.limit, (polls) => {
    res.send(polls);
  }, () => {
    res.status(500).end();
  });
};

const getMinimalPollList = (req, res) => {

  Poll.findAll({where: {userId: req.user.id, isDeleted: false},
    order: [['id', 'DESC']],
    include: [
      {model: PollQuestion},
    ],
  })
  .then(polls => {
    res.send(polls);
  })
  .catch(err => {
    res.status(500).end();
  });
};

export default getPollList;
