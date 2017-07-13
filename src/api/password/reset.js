import * as User from '../users/users.controller';
import ForgotPasswordModel from '../../models/password_reset';
import { forgotPassword as sendEmail } from '../email/email.controller';
import md5 from 'js-md5';

let findResetCode = function(req, res, next) {
  let code = req.body.code;
  ForgotPasswordModel.findOne({where: {resetCode: code}})
    .then(item => {
      if (!item) {
        res.status(404).json({error: 'record not found', code: 'NO_CODE'});
        return;
      }
      if (item.expireDate < new Date(Date.now()) || !item.valid) {
        res.status(410).json({error: 'reset code expired', code: 'CODE_EXPIRED'});
        return;
      }
      req.userId = item.userId;
      next();
    });
};

let invalidateResetLink = function(req, res, next) {
  let code = req.body.code;
  ForgotPasswordModel.update({valid: false}, {where: {resetCode: code}})
     .then(response => {
       res.status(200).json({success: 'password has been successfully updated'});
     });
};

export default function() {
  return [findResetCode, User.updateUserPasswordById, invalidateResetLink];
};
