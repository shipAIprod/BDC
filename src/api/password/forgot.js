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

export default function() {
  return [User.findUserByEmail, saveForgotPasswordCode, sendEmail];
};
