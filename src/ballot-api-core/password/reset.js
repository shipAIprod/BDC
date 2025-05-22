const bcrypt = require('bcryptjs');
const response = require('../lib/response');
const PasswordResetCode = require('../../models/password_reset_code');
const AuthenticationUser = require('../../models/authentication_user');

exports.handler = function (event, context, callback, res) {
  const {
    body: { token: resetCode, password },
  } = event;
  if (!resetCode) {
    callback('Reset token was not provided');
    return res.json(
      response.failure({
        status: 400,
        message: 'Reset token was not provided',
      }),
    );
  }
  if (!password) {
    callback('New password was not provided');
    return res.json(
      response.failure({
        status: 400,
        message: 'New password was not provided',
      }),
    );
  }

  findUserByResetCode(resetCode, (user) => {
    const now = new Date().getTime();
    if (!user || user.expireDate < now) {
      callback('This link is invalid or has expired, please request another one');
      return res.json(
        response.failure({
          status: 400,
          message: 'This link is invalid or has expired, please request another one',
        }),
      );
    }

    changePassword(user.userId, password, (err, response) => {
      if (err) {
        callback(err);
        return res.json(response.failure(err));
      }
      removeResetToken(resetCode, () => {
        callback(null, 'password reset');
        return res.json(
          response.success({
            message: 'password reset',
          }),
        );
      });
    });
  });
};

function removeResetToken(resetCode, callback) {
  PasswordResetCode.destroy({
    where: { resetCode },
  })
    .then(() => {
      callback(null);
    })
    .catch((err) => {
      console.log('Failed to remove reset token', err);
      callback(null);
    });
}

function findUserByResetCode(resetCode, callback) {
  PasswordResetCode.findOne({
    where: { resetCode },
  })
    .then((data) => {
      callback(data ? data.get({ plain: true }) : null);
    })
    .catch((err) => {
      console.log('Failed to find user from reset token', err);
      callback(null);
    });
}

function changePassword(userId, password, callback) {
  bcrypt.hash(password, +process.env.SALT_ROUNDS, function (err, hash) {
    if (err) {
      console.log('error when hashing user password', err);
      return callback('Failed to update account');
    }

    AuthenticationUser.update({ password: hash }, { where: { userId } })
      .then(([affectedCount]) => {
        if (affectedCount === 0) {
          return callback('Error when updating password');
        }
        // Fetch the updated user after the update
        return AuthenticationUser.findOne({ where: { userId } });
      })
      .then((updatedUser) => {
        callback(null, updatedUser ? updatedUser.get({ plain: true }) : null);
      })
      .catch((err) => {
        console.log('Error when updating user password', err);
        callback('Error when updating password');
      });
  });
}
