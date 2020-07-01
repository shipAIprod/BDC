import * as userInfoLib from '../../lib/migrate/userInfo';

export const addAccountNames = async (req, res, next) => {
  try {
    await userInfoLib.addAccountNames();
    res.status(200).end();
  } catch (e) {
    next(e);
  }
};