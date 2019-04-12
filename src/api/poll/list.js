import * as list from '../../controllers/poll/getList';

const getPollList = async (req, res) => {
  if(req.query.minimal) {
    return list.getMinimalPollList(req.user.id, (polls) => {
      res.send(polls);
    }, () => {
      res.status(500).end();
    });
  }
  const { page, limit, filter, question } = req.query;
  if(isNaN(page) || isNaN(limit)) {
    return res.status(400).end();
  }
  const listOptions = {
    userId: req.user.id,
    page,
    limit
  };

  if(Array.isArray(filter) && filter.length) {
    listOptions.filter = filter;
  }
  if(typeof question === 'string' && question.length) {
    listOptions.question = question;
  }

  try {
    await list.getPaginatedList(listOptions, (polls) => res.json(polls));
  } catch(e) {
    console.log('Failed to getPaginatedList:', e);
    res.status(500).end();
  }
};

export default getPollList;
