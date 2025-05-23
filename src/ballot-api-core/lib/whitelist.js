import Whitelist from '../../models/whitelist';
import BallotError from './BallotError';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const getById = async (id) => {
  if (!id) {
    throw new BallotError({
      message: 'Whitelist ID is required',
      id: 'GET_WHITELIST_INVALID_ID',
    });
  }

  try {
    const whitelist = await Whitelist.findByPk(id);
    return whitelist ? whitelist.get({ plain: true }) : null;
  } catch (error) {
    throw new BallotError({
      message: error.message || 'Failed to fetch whitelist',
      id: 'GET_WHITELIST_ERROR',
      originalError: error,
    });
  }
};

export const parseToken = async (token) => {
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    throw new BallotError({
      message: 'Invalid or expired token',
      id: 'PARSE_TOKEN_ERROR',
      originalError: error,
    });
  }
};
