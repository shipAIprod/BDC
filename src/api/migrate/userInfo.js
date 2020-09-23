import * as userInfoLib from '../../lib/migrate/userInfo';

export const addAccountNames = async (req, res, next) => {
  try {
    res.status(200).end();
    await userInfoLib.addAccountNames();
  } catch (e) {
    next(e);
  }
};

export const addLastActiveTemplate = async (req, res, next) => {
  try {
    res.status(200).end();
    await userInfoLib.setLastActiveTemplate();
  } catch (e) {
    next(e);
  }
};