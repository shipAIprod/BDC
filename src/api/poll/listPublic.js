import * as pollLib from '../../lib/poll';

export const getPollListWithTemplate = async (req, res, next) => {
  try {
    const pageNumber = req.params && !isNaN(parseInt(req.params.page)) 
      ? parseInt(req.params.page)
      : 1;
    const itemsPerPage = 50;
    const lowerLimit = (pageNumber - 1) < 0 ? 0 : (pageNumber - 1) * itemsPerPage;
    const upperLimit = pageNumber * itemsPerPage;

    const [userData, count] = await Promise.all([
      pollLib.get.publicList({ lowerLimit, upperLimit }),
      pollLib.get.totalPollCount()
    ]);

    res.render('pollListPublic', {
      basePath: process.env.API_ROOT,
      userData,
      pageNumber,
      pages: Math.ceil(count / itemsPerPage)
    });
  } catch (err) {
    next(err);
  }
};
