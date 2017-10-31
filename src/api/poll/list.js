import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import * as list from '../../controllers/poll/getList';
import EndpointSettings from '../../models/endpoint_setting';

const getPollList = (req, res) => {
  if(req.query.minimal) {
    return list.getMinimalPollList(req.user.id, (polls) => {
      res.send(polls);
    }, () => {
      res.status(500).end();
    });
  }

  list.getPaginatedList(req.user.id, req.query.page, req.query.limit, (polls) => {
    res.send(polls);
  }, () => {
    res.status(500).end();
  });
};


export default getPollList;
