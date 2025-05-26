import BallotError from '../lib/BallotError';
import * as utils from '../utils';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as voterLib from '../lib/voter';
import * as whitelistLib from '../lib/whitelist';
import { createUser } from './signup';
import errorHandler from '../lib/errorHandler';
import * as response from '../lib/response';

const loginAsync = async (email, password, accountName) => {
  try {
    const user = await utils.findUserByEmailAndAccount(email, accountName);
    if (!user) {
      throw new Error('Incorrect email or password');
    }
    await compareAsync(password, user.password);

    const token = jwt.sign(
      {
        id: user.userId,
      },
      process.env.VOTER_JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRATION_TIME,
      },
    );

    await voterLib.saveLastLoginDate(user.userId);
    return {
      authorization_token: token,
      id: user.userId,
    };
  } catch (e) {
    throw new BallotError({
      message: 'Incorrect email or password',
      id: 'LOGIN_GAMIFICATION_USER',
      statusCode: 401,
    });
  }
};

export const handler = async (event, res) => {
  try {
    if (
      !event.body ||
      typeof event.body.email !== 'string' ||
      typeof event.body.password !== 'string'
    ) {
      throw new BallotError({
        message: 'Missing credentials',
        id: 'LOGIN_GAMIFICATION_USER',
        statusCode: 401,
      });
    }

    try {
      const { email, password, accountName } = event.body;
      const res = await loginAsync(email, password, accountName);
      res.send(response.success(res));
    } catch (e) {
      throw new BallotError({
        message: 'Incorrect email or password',
        id: 'LOGIN_GAMIFICATION_USER',
        statusCode: 401,
      });
    }
  } catch (e) {
    res.send(response.failure(e));
  }
};

const compareAsync = (param1, param2) => {
  return new Promise(function (resolve, reject) {
    bcrypt.compare(param1, param2, (err, res) => (err || !res ? reject(err) : resolve(res)));
  });
};

const extractToken = (headers) => {
  const [type, token] = ((headers || {}).Authorization || '').split(' ');
  return type === 'Bearer' ? token : null;
};

export const loginByExternalToken = async (event, res) => {
  try {
    const externalToken = extractToken(event.headers);
    if (!externalToken) {
      throw new BallotError({
        message: 'Not authorized',
        id: 'LOGIN_BY_EXTERNAL_TOKEN_MISSING',
        statusCode: 401,
      });
    }
    let loginType = 'externalToken';
    let user = await voterLib.findVoterByExternalToken(externalToken);
    if (!user) {
      const userTokenInfo = await whitelistLib.parseToken(externalToken);
      const whitelist = await whitelistLib.getById(userTokenInfo.whitelistId);
      const participants = JSON.parse(whitelist.participants);
      const found = participants.filter((p) => p.email == userTokenInfo.userEmail);
      if (!found) {
        throw new BallotError({
          message: 'No user found',
          id: 'LOGIN_BY_EXTERNAL_TOKEN_NOT_FOUND',
          statusCode: 404,
        });
      }

      user = await voterLib.getVoterByEmail(userTokenInfo.userEmail);
      loginType = 'whitelist';
      if (!user) {
        const body = JSON.stringify({
          email: userTokenInfo.userEmail,
          password: 'pass-for-whitelist-token',
          name: userTokenInfo.userEmail,
          birthday: '1970-01-01',
          accountName: userTokenInfo.accountName,
        });

        await createUser({ body });
        user = await voterLib.getVoterByEmail(userTokenInfo.userEmail);

        if (!user) {
          throw new BallotError({
            message: 'No user found',
            id: 'LOGIN_BY_EXTERNAL_TOKEN_NOT_FOUND',
            statusCode: 404,
          });
        }
      }
    }
    const now = new Date().getTime();
    if (user.tokenExpireDate < now) {
      throw new BallotError({
        message: 'The provided code has expired',
        id: 'LOGIN_BY_EXTERNAL_TOKEN',
        statusCode: 400,
      });
    }
    const token = jwt.sign(
      {
        id: user.userId,
      },
      process.env.VOTER_JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRATION_TIME,
      },
    );

    await voterLib.saveLastLoginDate(user.userId);
    res.send(
      response.success({
        authorization_token: token,
        id: user.userId,
        loginType,
      }),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export { loginAsync };
