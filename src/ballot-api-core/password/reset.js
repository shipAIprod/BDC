import bcrypt from 'bcryptjs';
import * as response from '../lib/response';
import PasswordResetCode from '../../models/password_reset_code';
import AuthenticationUser from '../../models/authentication_user';

export const handler = function (event, context, callback, res) {
  const {
    body: { token: resetCode, password },
  } = event;
  if (!resetCode) {
    callback('Reset token was not provided');
    res.send(
      response.failure({
        status: 400,
        message: 'Reset token was not provided',
      }),
    );
  }
  if (!password) {
    callback('New password was not provided');
    res.send(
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
      res.send(
        response.failure({
          status: 400,
          message: 'This link is invalid or has expired, please request another one',
        }),
      );
    }

    changePassword(user.userId, password, (err, response) => {
      if (err) {
        callback(err);
        res.send(response.failure(err));
      }
      removeResetToken(resetCode, () => {
        callback(null, 'password reset');
        res.send(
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
