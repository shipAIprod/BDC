const uuid = require('uuid');
const ddb = require('../lib/ddb');
const utils = require('../utils');
const emailLib = require('../lib/providers/email');
const BallotError = require('../lib/BallotError');
const response = require('../lib/response');

const saveForgetPasswordResetCode = async (userId) => {
  const resetCode = uuid.v4();
  const expireDate = Date.now() + 24 * 60 * 60 * 1000;

  await ddb
    .put({
      TableName: 'password-reset-code',
      Item: {
        userId,
        resetCode,
        expireDate,
      },
    })
    .promise();

  return resetCode;
};

exports.handler = async (event, res) => {
  const { email, accountName, codeOnly } = event.body;

  const isValidEmail =
    email && email.match(/^[a-z0-9'._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);

  if (!isValidEmail) {
    throw new BallotError({
      statusCode: 400,
      message: 'Invalid email',
      id: 'BAD_REQUEST',
    });
  }

  const user = await utils.findUserByEmail(email);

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

  const URL = `${process.env.NEXTGEN_CDN_ORIGIN}/${accountName}?resetToken=${resetCode}`;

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

  return res.json(response.success({}));
};
