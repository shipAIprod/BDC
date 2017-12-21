import * as list from '../../controllers/poll/getList';

const getPollList = (req, res) => {
  if(req.query.minimal) {
    return list.getMinimalPollList(req.user.id, (polls) => {
      res.send(polls);
    }, () => {
      res.status(500).end();
    });
  }
  const listOptions = {
    userId: req.user.id,
    page: req.query.page,
    limit: req.query.limit
  };

  if (req.query.filter && req.query.filter.length) {
    listOptions.filter = req.query.filter;
  }

  list.getPaginatedList(listOptions, (polls) => {
    res.send(polls);
  }, () => {
    res.status(500).end();
  });
};


export default getPollList;
