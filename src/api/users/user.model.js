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
          user.password = passwordHash; // eslint-disable-line no-param-reassign
          user.revision = user.revision ? user.revision + 1 : 1; // eslint-disable-line
        });
    }
    return Promise.resolve();
  }

  User.beforeCreate(beforeSave);
  User.beforeUpdate(beforeSave);

  return User;
});
