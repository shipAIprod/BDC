import BallotError from '../../lib/errors/BallotError';
import permissionsLib from '../../lib/permissions';

const isAdmin = (req, res, next) => {
  try {
    const { user } = req;

    if (!permissionsLib.checkAccess({ resource: {}, user })) {
      throw Error('access denied');
    }

    next();
  } catch (e) {
    next(new BallotError({ message: 'admin access denied', id: 'ADMIN_ACCESS_DENIED', statusCode: 401 }));
  }
};

const checkAccess = ({ resource, groups }) => (req, res, next) => {
  try {
    const testResource = req.data[resource];

    if (!testResource) {
      throw Error('test resource not found');
    }

    const { user } = req;

    if (!permissionsLib.checkAccess({ resource: testResource, user, groups })) {
      throw Error('access denied');
    }

    next();
  } catch (e) {
    next(new BallotError({ message: e, id: 'ACCESS_DENIED', statusCode: 401 }));
  }
};

module.exports = {
  isAdmin,
  checkAccess
};
