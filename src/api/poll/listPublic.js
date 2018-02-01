import * as list from '../../controllers/poll/getList';

const getPollListWithTemplate = (req, res) => {
  const pageNumber = req.params &&
                     !isNaN(parseInt(req.params.page)) ?
                     parseInt(req.params.page) :
                     1;
  const itemsPerPage = 50;
  const lowerLimit = (pageNumber - 1) < 0 ? 0 : (pageNumber - 1) * itemsPerPage;
  const upperLimit = pageNumber * itemsPerPage;

  list.getPublicList({
    lowerLimit,
    upperLimit
  }, (err, userData) => {
    if(err) {
      return res.status(400).end();
    }
    list.getTotalPollCount((err, count) => {
      if(err) {
        return res.status(400).end();
      }
      res.render('pollListPublic', {
        basePath: process.env.API_ROOT,
        userData,
        pageNumber,
        pages: Math.ceil(count / itemsPerPage)
      });
    });
  });
};

export default getPollListWithTemplate;
