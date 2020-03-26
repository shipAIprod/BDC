import * as User from '../users/users.controller';
import ForgotPasswordModel from '../../models/password_reset';

const findResetCode = async (req, res, next) => {
  try {
    const { code = null } = req.body;

    const resetCode = await ForgotPasswordModel.findOne({ where: { resetCode: code } });

    if (!resetCode) {
      return res.status(404).json({
        error: 'record not found',
        code: 'NO_CODE'
      });
    }

    if (resetCode.expireDate < new Date(Date.now()) || !resetCode.valid) {
      return res.status(410).json({
        error: 'reset code expired',
        code: 'CODE_EXPIRED'
      });
    }

    req.userId = resetCode.userId;
    next();
  } catch (err) {
    res.sendStatus(500);
  }
};

const invalidateResetLink = async (req, res) => {
  try {
    const { code } = req.body;

    await ForgotPasswordModel.update(
      {
        valid: false
      },
      {
        where: {
          resetCode: code
        }
      },
    );

    res.json({ success: 'password has been successfully updated' });
  } catch (err) {
    res.sendStatus(500);
  }
};

export default function() {
  return [findResetCode, User.updateUserPasswordById, invalidateResetLink];
}
