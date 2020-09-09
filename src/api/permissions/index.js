import BallotError from '../../lib/errors/BallotError';
import * as permissionsLib from '../../lib/permissions';

export const isAdmin = (req, res, next) => {
  try {
    const { user } = req;
    
    if (!permissionsLib.checkAccess({ resource: {}, user, groups: ['admin'] })) {
      throw Error('access denied');
    }

    next();
  } catch (e) {
    next(new BallotError({ message: 'admin access denied', id: 'ADMIN_ACCESS_DENIED', statusCode: 401 }));
  }
};

export const checkAccess = ({ resource, groups }) => (req, res, next) => {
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

export const producerModeEnabled = (req, res, next) => {
  try {
    const {
      permissions: {
        producerMode
      }
    } = req.data;

    if (!producerMode) {
      throw new BallotError({
        message: 'producer access denied',
        id: 'PRODUCER_ACCESS_DENIED',
        statusCode: 401
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};