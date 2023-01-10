import * as appsumoLib from '../../lib/appsumo';
import * as inviteLib from '../../lib/invite';
import BallotError from '../../lib/errors/BallotError';
import * as plansLib from '../../lib/plans';
import * as userInfoLib from '../../lib/userInfo';
import * as responseLimitLib from '../../lib/responseLimit';

const maxCodesPerUser = 5;

export const redeemCode = async (req, res, next) => {
  try {
    req.data = req.data || {};
    const {
      body: {
        appsumoCode: code
      },
      user: {
        id: userId
      }
    } = req;
    if (!code) {
      throw new BallotError({
        message: 'Code is missing',
        id: 'APPSUMO_CODE_MISSING',
        statusCode: 400
      });
    }
    req.data.code = code;
    req.data.adminId = userId;
    let redeemedCount = await appsumoLib.getRedeemedCodesCount(userId);
    if (redeemedCount === maxCodesPerUser) {
      throw new BallotError({
        message: 'Max AppSumo codes redeemed',
        id: 'MAX_CODES_REDEEMED',
        statusCode: 403
      });
    }

    await appsumoLib.redeemCode({ userId, code });
    redeemedCount++;
    req.data.plan = await appsumoLib.getPlanInfo(redeemedCount);
    await inviteLib.setLimit({
      userId,
      limit: req.data.plan.numUsers - 1
    });
    next();
  } catch (e) {
    next(e);
  }
};

export const applyAppSumoPlan = async (req, res, next) => {
  try {
    req.data = req.data || {};
    const {
      data: {
        plan,
        adminId
      }
    } = req;

    if (!plan || !adminId) {
      return next();
    }

    const users = await inviteLib.getInvitedUsers(adminId);
    users.push(adminId);

    plan.responses = Math.round(plan.responses / users.length);
    for (const userId of users) {
      await plansLib.assignWebOnlyPlan(userId);
      await userInfoLib.update({ userId, planId: plan.id, isChatExpired: false });
      await responseLimitLib.updateLimit(
        {
          plan,
          userId
        },
        true
      );
    }
    next();
  } catch (e) {
    next(e);
  }
};

export const getPlan = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    const numCodes = await appsumoLib.getRedeemedCodesCount(userId);
    res.json(await appsumoLib.getPlanInfo(numCodes));
  } catch (e) {
    next(e);
  }
};

export const getRedeemedCodes = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    res.json(await appsumoLib.getRedeemedCodes(userId));
  } catch (e) {
    next(e);
  }
};
