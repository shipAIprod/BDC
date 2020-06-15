import { updateUserPasswordById } from '../users/users.controller';
import ForgotPasswordModel from '../../models/password_reset';
import User from '../../models/user';

const ERROR_CODES = {
  NO_CODE: 'NO_CODE',
  CODE_EXPIRED: 'CODE_EXPIRED',
  PREVIOUS_PASSWORD_NOT_ALLOWED: 'PREVIOUS_PASSWORD_NOT_ALLOWED'
};

const isValidResetCode = code => code.expireDate > new Date(Date.now()) && code.valid;

const putResetCodeToBody = (req, res, next) => {
  const { code } = req.query;

  if (!code) {
    return res.sendStatus(400);
  }

  req.body = { code };

  next();
};

const findResetCode = async (req, res, next) => {
  try {
    const { code = null } = req.body;
    const resetCode = await ForgotPasswordModel.findOne({ where: { resetCode: code } });

    if (!resetCode) {
      return res.status(404).json({
        error: 'record not found',
        code: ERROR_CODES.NO_CODE
      });
    }

    req.userId = resetCode.userId;
    req.resetCode = resetCode;
    next();
  } catch (err) {
    err.status = 500;
    next(err);
  }
};

const validateCode = (req, res, next) => {
  if (!isValidResetCode(req.resetCode)) {
    return res.status(410).json({
      error: 'reset code expired',
      code: ERROR_CODES.CODE_EXPIRED
    });
  }

  next();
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
        code: ERROR_CODES.PREVIOUS_PASSWORD_NOT_ALLOWED
      });
    }

    next();
  } catch (err) {
    err.status = 500;
    next(err);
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
    err.status = 500;
    next(err);
  }
};

const checkResetCodeValidity = (req, res) => {
  const isValid = isValidResetCode(req.resetCode);
  const payload = { isValid };

  if (!isValid) {
    payload.code = ERROR_CODES.CODE_EXPIRED;
  }

  res.json(payload);
};

export const validateResetCode = () => [
  putResetCodeToBody,
  findResetCode,
  checkResetCodeValidity
];

export const resetPassword = () => [
  findResetCode,
  validateCode,
  verifyNewPassword,
  updateUserPasswordById,
  invalidateResetLink
];
