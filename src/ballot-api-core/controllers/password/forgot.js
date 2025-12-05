import { v4 as uuid } from 'uuid';
import * as authenticationUser from '../../lib/authenticationUser';
import * as emailLib from '../../lib/providers/email';
import BallotError from '../../lib/BallotError';
import * as response from '../../lib/response';
import PasswordResetCode from '../../../models/password_reset_code';

const saveForgetPasswordResetCode = async (userId) => {
  const resetCode = uuid();
  const expireDate = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await PasswordResetCode.create({
    userId,
    resetCode,
    expireDate,
  });

  return resetCode;
};

export const handler = async (req, res) => {
  const { email, accountName, codeOnly, returnUrl, pollGroupId } = req.body;

  const isValidEmail = email && email.match(/^[a-z0-9'._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);

  if (!isValidEmail) {
    throw new BallotError({
      statusCode: 400,
      message: 'Invalid email',
      id: 'BAD_REQUEST',
    });
  }

  // Use accountName if provided to find the correct user (users can have same email across different accounts)
  const user = accountName
    ? await authenticationUser.findUserByEmailAndAccount(email, accountName)
    : await authenticationUser.findUserByEmail(email);

  if (!user || user.provider !== 'email') {
    throw new BallotError({
      statusCode: 404,
      message: 'User not found',
      id: 'NOT_FOUND',
    });
  }

  const resetCode = await saveForgetPasswordResetCode(user.userId);

  if (codeOnly) {
    return { code: resetCode };
  }

  // Build reset URL based on context (poll group vs single poll)
  let resetUrl;
  if (pollGroupId) {
    // Poll group format: /pollGroups/{accountName}/pollgroup/{pollGroupId}
    const baseUrl = `${process.env.NEXTGEN_CDN_ORIGIN}/pollGroups/${accountName}/pollgroup/${pollGroupId}`;
    resetUrl = `${baseUrl}?resetToken=${resetCode}`;
  } else {
    // Single poll format: /{accountName}
    resetUrl = `${process.env.NEXTGEN_CDN_ORIGIN}/${accountName}?resetToken=${resetCode}`;
  }

  // Add returnUrl if provided to redirect user back after reset
  if (returnUrl) {
    resetUrl += `&returnUrl=${encodeURIComponent(returnUrl)}`;
  }

  const URL = resetUrl;

  const body = `Hi ${user.name},<br><br>
    Click the button below to reset your password <br><br>
    <a href='${URL}' style='display: inline-block;
      padding: 6px 12px;
      margin-bottom: 0;
      font-size: 14px;
      font-weight: 400;
      user-select: none;
      background-image: none;
      border: 1px solid transparent;
      border-radius: 4px;
      color: #fff;
      background-color: #4CAF50;
      border-color: #4CAF50;
      text-decoration: none;'>
    Reset Your Password</a> <br><br>
    If you have not requested to reset your password, please ignore this email.<br><br>

    Thanks, <br>
    ${process.env.SENDGRID_FROM_LABEL}`;

  await emailLib.send({
    to: email,
    subject: 'Password Reset Request',
    message: body,
  });

  res.send(response.success({}));
};
