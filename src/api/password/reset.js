import * as User from '../users/users.controller';
import ForgotPasswordModel from '../../models/password_reset';
import { forgotPassword as sendEmail } from '../email/email.controller';
import md5 from 'js-md5';

let saveForgotPasswordCode = function(req, res, next) {
  let expireDate = new Date(new Date().getTime() + (24 * 60 * 60 * 1000));
  let resetCode = md5(Date.now().toString() + req.user.email);

  ForgotPasswordModel.create({
    userId: req.user.id,
    resetCode: resetCode,
    expireDate: expireDate
  }).then(passwordReset => {
    req.resetCode = passwordReset.resetCode;
    next();
  });
};

let findResetCode = function(req, res, next) {
  let code = req.body.code;
  ForgotPasswordModel.findOne({where: {resetCode: code}})
    .then(item => {
      if (!item) {
        res.status(404).json({error: 'record not found', code: 'NO_CODE'});
        return;
      }
      console.log('item.expireDate', item.expireDate,  new Date(Date.now()));
      if (item.expireDate < new Date(Date.now())) {
        res.status(410).json({error: 'reset code expired', code: 'CODE_EXPIRED'})
      }
      console.log('item', item.userId)
      req.userId = item.userId;
      next();
    });
};

let checkCode = function(req, res, next) {
  console.log('req', req.passwordReset);
};

// find user by code check expiration
// change password

export default function() {
  return [findResetCode, User.updateUserPasswordById];
};
