const aws = require('aws-sdk');
const docClient = new aws.DynamoDB.DocumentClient({ region: process.env.AWS_REGION_ID });
const bcrypt = require('bcryptjs');
const response = require('../lib/response');

exports.handler = function(event, context, callback, res) {
  const {
    body: {
      token: resetCode,
      password
    }
  } = event;
  if (!resetCode) {
    callback('Reset token was not provided');
    return res.json(response.failure({
      status: 400,
      message: 'Reset token was not provided'
    }));
  }
  if (!password) {
    callback('New password was not provided');
    return res.json(response.failure({
      status: 400,
      message: 'New password was not provided'
    }));
  }

  findUserByResetCode(resetCode, (user) => {
    const now = (new Date()).getTime();
    if (!user || user.expireDate < now) {
      callback('This link is invalid or has expired, please request another one');
      return res.json(response.failure({
        status: 400,
        message: 'This link is invalid or has expired, please request another one'
      }));
    }

    changePassword(user.userId, password, (err, response) => {
      if (err) {
        callback(err);
        return res.json(response.failure(err));
      }
      removeResetToken(resetCode, () => {
        callback(null, 'password reset');
        return res.json(response.success({
          message: 'password reset'
        }));
      });
    });
  });
};

function removeResetToken(resetCode, callback) {
  docClient.delete({
    TableName: 'password-reset-code',
    Key: { resetCode }
  }, function(err, data) {
    if (err) {
      console.log('Failed to remove reset token', err);
    }
    callback(null);
  });
}

function findUserByResetCode(resetCode, callback) {
  docClient.get({
    TableName: 'password-reset-code',
    Key: { resetCode }
  }, function(err, data) {
    if (err) {
      console.log('Failed to find user from reset token', err);
      return callback(null);
    }
    callback(data.Item);
  });
}

function changePassword(userId, password, callback) {
  bcrypt.hash(password, +process.env.SALT_ROUNDS, function(err, hash) {
    if (err) {
      console.log('error when hashing user password', err);
      return callback('Failed to update account');
    }

    let params = {
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      Key: {
        userId
      },
      UpdateExpression: 'set password = :hash',
      ExpressionAttributeValues: {
        ':hash': hash,
      },
      ReturnValues: 'UPDATED_NEW'
    };

    docClient.update(params, (err, data) => {
      if (err) {
        console.log('Error when updating user password', err);
        return callback('Error when updating password');
      }

      callback(null, data);
    });
  });
}