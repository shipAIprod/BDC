import AppSumoCode from '../../models/appsumo_code';
import AppSumoPlan from '../../models/appsumo_plan';
import User from '../../models/user';
import BallotError from '../../lib/errors/BallotError';
import { Op } from 'sequelize';

export const getRedeemedCodesCount = async (redeemingUserId) => {
  try {
    return await AppSumoCode.count({
      where: {
        redeemingUserId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'APPSUMO_GET_REDEEMED_CODES_COUNT', statusCode: 500 });
  }
};

export const getRedeemedCodes = async (redeemingUserId) => {
  try {
    const records = await AppSumoCode.findAll({
      where: {
        redeemingUserId
      },
      raw: true
    });
    return records.map(({ id: codeId, code, updatedAt }) => ({
      codeId,
      code,
      updatedAt
    }));
  } catch (e) {
    throw new BallotError({ message: e, id: 'APPSUMO_GET_REDEEMED_CODES', statusCode: 500 });
  }
};

export const redeemCode = async ({ userId, code }) => {
  try {
    const [ affectedRows ] = await AppSumoCode.update({
      redeemingUserId: userId
    }, {
      where: {
        redeemingUserId: null,
        code
      }
    });
    if (!affectedRows) {
      throw new BallotError({ message: 'Invalid code', id: 'APPSUMO_REDEEM_CODE_INVALID', statusCode: 400 });
    }
  } catch (e) {
    throw e instanceof BallotError ? e : new BallotError({ message: e, id: 'APPSUMO_REDEEM_CODE', statusCode: 500 });
  }
};

export const getPlanInfo = async (numCodes = 1) => {
  try {
    return await AppSumoPlan.findOne({
        where: {
          numCodes
        },
        raw: true
      }
    );
  } catch (e) {
    throw new BallotError({ message: e, id: 'APPSUMO_PLAN_INFO', statusCode: 500 });
  }
};

export const getAll = async () => {
  try {
    return await User.findAll({
        include: [{
          model: AppSumoCode,
          where: {
            redeemingUserId: {
              [Op.ne]: null
            }
          }
        }]
      }
    );
  }
   catch (e) {
     throw new BallotError({ message: e, id: 'APPSUMO_GET_ALL', statusCode: 500 });
   }
};