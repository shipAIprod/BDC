import { updateUserPasswordById } from '../users/users.controller';
import ForgotPasswordModel from '../../models/password_reset';
import User from '../../models/user';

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

const verifyNewPassword = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.sendStatus(400);
    }

    const user = await User.findOne({ where: { id: req.userId } });

    const isSamePassword = await user.verifyPassword(password);

    if (isSamePassword) {
      return res.status(400).json({
        error: 'Previous password isn\'t allowed. Please enter new password.',
        code: 'PREVIOUS_PASSWORD_NOT_ALLOWED'
      });
    }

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
  return [
    findResetCode,
    verifyNewPassword,
    updateUserPasswordById,
    invalidateResetLink
  ];
}
