import * as UserHelper from '../../helpers/user';
import getPoll from '../../controllers/poll/getPoll';
import * as userLib from '../../lib/users';

function getPageByAccountName(accountName, res) {
  getPoll.getActivePollByAccount(accountName, (err, poll) => {
    if (err || !poll || poll.type !== 'qa') {
      return res.status(404).end();
    }

    userLib.getUserByAccountName(accountName, (error, user) => {
      if (error) {
        return res.status(404).end();
      }
      res.render('questionAndAnswer', {
        pollInfo: JSON.stringify(poll),
        user: JSON.stringify(UserHelper.censorUserData(user)),
        basePath: process.env.API_ROOT
      });
    });
  });
}

export const getUserByAccountName = (req, res, next) => {
  try {
    const {
      accountName
    } = req.params;
    userLib.getUserByAccountName(accountName, (error, user) => {
      if (error) {
        error.status = 400;
        return next(error);
      }
      req.user = user;
      next();
    });
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export function getQAPage(req, res, next) {
  if (!req.params.accountName) {
    return res.status(404).end();
  }
  return getPageByAccountName(req.params.accountName, res);
}
