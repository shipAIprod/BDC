import randomString from 'crypto-random-string';

import * as User from '../users/users.controller';
import ForgotPasswordModel from '../../models/password_reset';
import { forgotPassword as sendEmail } from '../email/email.controller';

const saveForgotPasswordCode = async (req, res, next) => {
  try {
    if (!req.data) {
      req.data = {};
    }

    const { id: userId } = req.user;

    const expireDate = new Date(new Date().getTime() + (24 * 60 * 60 * 1000));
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
    res.sendStatus(500);
  }
};

export default function() {
  return [User.findUserByEmail, saveForgotPasswordCode, sendEmail];
}
