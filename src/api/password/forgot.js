import moment from 'moment';
import { Op } from 'sequelize';
import randomString from 'crypto-random-string';

import * as User from '../users';
import ForgotPasswordModel from '../../models/password_reset';
import { forgotPassword as sendForgotPasswordEmail } from '../email/email.controller';

const isLimitReached = async (userId) => {
  const dateWithFiveMinutesLimit = moment().subtract(5, 'minutes').toDate();

  const resetPasswordCodeList = await ForgotPasswordModel.findAll({
    where: {
      userId,
      valid: true,
      createdAt: {
        [Op.gt]: dateWithFiveMinutesLimit
      }
    }
  });

  return resetPasswordCodeList && resetPasswordCodeList.length;
};

const saveForgotPasswordCode = async (req, res, next) => {
  try {
    if (!req.data) {
      req.data = {};
    }

    const { id: userId } = req.user;

    const limitReached = await isLimitReached(userId);
    if (limitReached) {
      return res.status(400).json({
        code: 'TIME_LIMIT_REACHED',
        message: 'Please try again in 5 minutes'
      });
    }

    const expireDate = moment().add(1, 'day').toDate();
    const resetCode = randomString({ length: 64 });
    await ForgotPasswordModel.update(
      {
        valid: false
      },
      {
        where: {
          userId,
          valid: true
        }
      },
    );

    const resetPassword = await ForgotPasswordModel.create({ userId, resetCode, expireDate });

    req.data.resetCode = resetPassword.resetCode;
    next();
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
};

export default function() {
  return [User.findUserByEmail, saveForgotPasswordCode, sendForgotPasswordEmail];
}
