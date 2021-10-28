import * as responseLimitLib from '../../lib/responseLimit';

export const insertResponseLimitsForExistingUsers = async (req, res, next) => {
  try {
    await responseLimitLib.insertResponseLimitsForExistingUsers();
    res.send({ message: 'successfully inserted' });
  } catch (err) {
    next(err);
  }
};

const getUserInfo = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    const { planLimit, responseCount } = await responseLimitLib.getPlanInfo(userId);
    req.planLimit = planLimit;
    req.responseCount = responseCount;
    next();
  } catch (e) {
    next(e);
  }
};

const responseCount = (req, res) => {
  if (
    typeof req.planLimit !== 'undefined' &&
    typeof req.responseCount !== 'undefined'
  ) {
    res.send({
      responseCount: req.responseCount,
      planLimit: req.planLimit
    });
  } else {
    res.send({
      responseCount: 0,
      planLimit: 0
    });
  }
};

export const validateResponseLimit = (req, res, next) => {
  if (
    !req.body.isActive ||
    (typeof req.responseCount !== 'undefined' &&
      typeof req.planLimit !== 'undefined' &&
      req.responseCount < req.planLimit)
  ) {
    next();
  } else {
    res.status(400).json({ error: 'User response Limit reached!' });
  }
};

export const getResponseCount = [getUserInfo, responseCount];
export const checkResponseLimit = [getUserInfo, validateResponseLimit];