import database from '../../lib/database';
import * as security from '../../lib/security';
import User from '../../models/user';

export default database.import('User', (sequelize, DataTypes) => {
  User.beforeValidate((user) => {
    if (user.isNewRecord) {
      // eslint-disable-next-line no-param-reassign
      user.salt = security.generateSalt();
    }
  });

  function beforeSave(user) {
    if (user.changed('password')) {
      return security.hashPassword(user.password, user.salt)
        .then((passwordHash) => {
          // eslint-disable-next-line no-param-reassign
          user.password = passwordHash;
        });
    }
    return Promise.resolve();
  }

  User.beforeCreate(beforeSave);
  User.beforeUpdate(beforeSave);

  return User;
});
