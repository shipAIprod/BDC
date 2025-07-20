import jwt from 'jsonwebtoken';
const bearerText = 'Bearer ';
import bcrypt from 'bcryptjs';
const uuid = require('uuid');
const moment = require('moment');
const { sha256 } = require('../../utils/hash');
import BallotError from '../../lib/BallotError';
import errorHandler from '../../lib/errorHandler';
import * as response from '../../lib/response';
import * as voterLib from '../../lib/voter';
import * as userLib from '../../../lib/users';
import * as cryptoLib from '../../../lib/crypto';
import * as whitelistLib from '../../../lib/whitelist/index.js';
import {
  findUserByEmailAndAccount,
  findUserByEmail,
} from '../../lib/authenticationUser';

const verifyToken = ({ jwtOwner, token }) =>
  new Promise((y, n) => {
    // Validate token format before verification
    const cleanToken = token.replace(bearerText, '');
    if (!cleanToken || cleanToken === 'null' || cleanToken === 'undefined') {
      return n(new Error('Invalid token format'));
    }

    jwt.verify(
      cleanToken,
      jwtOwner === 'appUser'
        ? process.env.APP_USER_JWT_SECRET
        : process.env.VOTER_JWT_SECRET,
      (err, decoded) => (err ? n(err) : y(decoded))
    );
  });

const authorize =
  (jwtOwner = 'voter', optional = false) =>
  async (req, res, next) => {
    try {
      const token = req.headers.authorization;
      let user = { id: 'unregistered' };

      if (
        typeof token === 'string' &&
        token.trim() !== '' &&
        token.replace(bearerText, '') !== 'null' &&
        token.replace(bearerText, '') !== 'undefined'
      ) {
        user = await verifyToken({ jwtOwner, token });
      } else if (!optional) {
        throw new Error('Unauthorized');
      }

      // Attach user to request for downstream handlers if needed
      req.user = user;
      next();
    } catch (e) {
      console.log('Failed to authorize', e);
      res.status(401).json({ error: 'Unauthorized' });
    }
  };

export const authorizeCustomer = async (req, res, next) => {
  try {
    const authorizationToken =
      typeof req.authorizationToken === 'string' ? req.authorizationToken : '';
    if (!authorizationToken) {
      throw new Error('Unauthorized');
    }
    const buffer = new Buffer.from(
      authorizationToken.replace('Basic ', ''),
      'base64'
    );
    const [email, token] = buffer.toString('ascii').split(':');
    const user = await userLib.getByEmail(email);
    if (user && user.token === token) {
      req.user = { id: user.userId };
      next();
    }
    throw new Error('Unauthorized');
  } catch (e) {
    console.error('Authorize_Customer_Error', e);
    res.status(401).json({ error: 'Unauthorized' });
  }
};

export const userId = async (req, res) => {
  try {
    const { email } = req.params;
    if (!email) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_ID_BY_EMAIL',
        statusCode: 400,
      });
    }
    const user = await voterLib.getVoterByEmail(email);
    res.send(response.success({ id: user.userId }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const userInfo = async (req, res) => {
  try {
    const { voterId } = req.params;
    if (!voterId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_WITH_VOTER_ID',
        statusCode: 400,
      });
    }
    const { email, name, accountName, birthday } = await voterLib.getVoterById(
      voterId
    );
    return response.success({ email, name, accountName, birthday });
  } catch (e) {
    await errorHandler(e);
    return response.failure(e);
  }
};

export const userInfoByExternalId = async (req, res) => {
  try {
    const { token } = req.params;
    if (!token) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'USER_INFO_BY_EXTERNAL_ID',
        statusCode: 400,
      });
    }
    const user = await voterLib.findVoterByExternalToken(token);
    if (!user) {
      throw new BallotError({
        message: 'no user found',
        id: 'LOGIN_BY_EXTERNAL_TOKEN_NOT_FOUND',
        statusCode: 404,
      });
    }
    const { email, name, accountName, birthday, tokenExpireDate } = user;
    const now = new Date().getTime();
    if (tokenExpireDate < now) {
      throw new BallotError({
        message: 'The provided code has expired',
        id: 'LOGIN_BY_EXTERNAL_TOKEN_EXPIRED',
        statusCode: 400,
      });
    }
    res.send(response.success({ email, name, accountName, birthday, token }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const loginAsync = async (email, password, accountName) => {
  try {
    console.log('🚀 ~ loginAsync ~ email:', email, 'accountName:', accountName);

    // First try to find user by email and accountName
    let user = await findUserByEmailAndAccount(email, accountName);
    console.log('🚀 ~ loginAsync ~ user found by email+accountName:', !!user);

    // If not found, try to find by email only to see if accountName is different
    if (!user) {
      console.log('🚀 ~ loginAsync ~ trying to find user by email only...');
      user = await findUserByEmail(email);
      console.log('🚀 ~ loginAsync ~ user found by email only:', !!user);

      if (user) {
        console.log(
          '🚀 ~ loginAsync ~ user found with different accountName:',
          user.accountName
        );
        console.log('🚀 ~ loginAsync ~ expected accountName:', accountName);
        // User exists but with different accountName - this might be the issue
      }
    }

    if (!user) {
      throw new Error('Incorrect email or password');
    }

    console.log('🚀 ~ loginAsync ~ comparing passwords...');
    console.log('🚀 ~ loginAsync ~ provided password length:', password.length);
    console.log(
      '🚀 ~ loginAsync ~ stored password hash length:',
      user.password.length
    );
    console.log(
      '🚀 ~ loginAsync ~ stored password hash starts with:',
      user.password.substring(0, 10) + '...'
    );
    await compareAsync(password, user.password);
    console.log('🚀 ~ loginAsync ~ password comparison successful');

    const token = jwt.sign(
      {
        id: user.userId,
      },
      process.env.VOTER_JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRATION_TIME,
      }
    );
    console.log('🚀 ~ loginAsync ~ token generated:', token);

    await voterLib.saveLastLoginDate(user.userId);
    return {
      authorization_token: token,
      id: user.userId,
    };
  } catch (e) {
    console.error('🚀 ~ loginAsync ~ error:', e.message, e.stack);
    throw new BallotError({
      message: 'Incorrect email or password',
      id: 'LOGIN_GAMIFICATION_USER_ERROR',
      statusCode: 401,
    });
  }
};

export const signin = async (req, res) => {
  try {
    console.log('🚀 ~ signin ~ req.body:', req.body);
    console.log('🚀 ~ signin ~ req.body.email:', req.body && req.body.email);
    console.log(
      '🚀 ~ signin ~ req.body.password:',
      req.body && req.body.password ? '[HIDDEN]' : 'undefined'
    );
    console.log(
      '🚀 ~ signin ~ req.body.accountName:',
      req.body && req.body.accountName
    );

    if (
      !req.body ||
      typeof req.body.email !== 'string' ||
      typeof req.body.password !== 'string'
    ) {
      console.log('🚀 ~ signin ~ validation failed');
      throw new BallotError({
        message: 'Missing credentials',
        id: 'LOGIN_GAMIFICATION_USER_MISSING_CREDENTIALS',
        statusCode: 401,
      });
    }

    try {
      const { email, password, accountName } = req.body;
      console.log('🚀 ~ signin ~ calling loginAsync with:', {
        email,
        accountName,
        password: '[HIDDEN]',
      });
      const loginResult = await loginAsync(email, password, accountName);
      console.log('🚀 ~ signin ~ login successful');
      res.send(response.success(loginResult));
    } catch (e) {
      console.error('🚀 ~ signin ~ loginAsync failed:', e.message);
      throw new BallotError({
        message: 'Incorrect email or password',
        id: 'LOGIN_GAMIFICATION_USER_INCORRECT_CREDENTIALS',
        statusCode: 401,
      });
    }
  } catch (e) {
    console.error('🚀 ~ signin ~ final error:', e.message);
    res.send(response.failure(e));
  }
};

const compareAsync = (param1, param2) => {
  return new Promise((resolve, reject) => {
    console.log('🚀 ~ compareAsync ~ param1 (provided password):', param1);
    console.log('🚀 ~ compareAsync ~ param2 (stored hash):', param2);

    if (!param1 || !param2) {
      console.log('🚀 ~ compareAsync ~ invalid parameters');
      return reject(new Error('Invalid parameters for password comparison'));
    }

    bcrypt.compare(param1, param2, (err, result) => {
      console.log('🚀 ~ compareAsync ~ bcrypt result:', result, 'error:', err);
      if (err) {
        console.log('🚀 ~ compareAsync ~ bcrypt error:', err);
        return reject(new Error('Password comparison failed'));
      }
      if (!result) {
        console.log('🚀 ~ compareAsync ~ password mismatch');
        return reject(new Error('Password does not match'));
      }
      console.log('🚀 ~ compareAsync ~ password match successful');
      resolve(result);
    });
  });
};

const extractToken = (headers) => {
  const [type, token] = ((headers || {}).authorization || '').split(' ');
  return type === 'Bearer' ? token : null;
};

export const loginByExternalToken = async (req, res) => {
  try {
    const externalToken = extractToken(req.headers);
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
      const participants = whitelist.participants;
      const found = participants.filter(
        (p) => p.email == userTokenInfo.userEmail
      );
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
        const userData = {
          email: userTokenInfo.userEmail,
          password: 'pass-for-whitelist-token',
          name: userTokenInfo.userEmail,
          birthday: '1970-01-01',
          accountName: userTokenInfo.accountName,
          isWhitelist: true,
        };
        await createUserInternal(userData);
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
      }
    );

    await voterLib.saveLastLoginDate(user.userId);
    res.send(
      response.success({
        body: JSON.stringify({
          authorization_token: token,
          id: user.userId,
          loginType,
          name: user.email,
        }),
      })
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const signup = async (req, res) => {
  try {
    const userInfo = loadUserFields(req.body);
    if (userInfo.error) {
      throw new BallotError({
        message: userInfo.error,
        id: 'SIGNUP_GAMIFICATION_USER',
        statusCode: 500,
      });
    }
    delete userInfo.error;

    const existingUser = await findUserByEmailAndAccount(
      userInfo.email,
      userInfo.accountName
    );
    if (existingUser) {
      if (userInfo.loginWithoutPass || userInfo.password === 'rAVe') {
        // use this scenario for Rave's customers too
        const token = jwt.sign(
          {
            id: existingUser.userId,
          },
          process.env.VOTER_JWT_SECRET,
          {
            expiresIn: process.env.JWT_EXPIRATION_TIME,
          }
        );

        voterLib.saveLastLoginDate(existingUser.userId);
        res.send(
          response.success({
            authorization_token: token,
            id: existingUser.userId,
          })
        );
      } else {
        throw new BallotError({
          message: 'User already exists',
          id: 'SIGNUP_GAMIFICATION_USER',
          statusCode: 500,
        });
      }
    }
    const hash = await bcrypt.hash(userInfo.password, +process.env.SALT_ROUNDS);
    userInfo.userId = uuid.v4();
    const password = userInfo.password;
    userInfo.password = hash;
    userInfo.provider = 'email';

    await voterLib.createVoter(userInfo);
    res.send(
      response.success(
        await loginAsync(userInfo.email, password, userInfo.accountName)
      )
    );
  } catch (e) {
    res.send(response.failure(e));
  }
};

// Internal function for creating users (used by other functions)
const createUserInternal = async (userData, options = {}) => {
  try {
    const userInfo = loadUserFields(userData);
    if (userInfo.error) {
      throw new Error(userInfo.error);
    }
    delete userInfo.error;

    const user = await voterLib.getVoterByEmail(userInfo.email);
    if (user) {
      throw new BallotError({
        message: 'User already exists',
        id: 'REGISTER_AND_GENERATE_TOKEN_USER_EXISTS',
        statusCode: 400,
      });
    }
    const hash = await bcrypt.hash(userInfo.password, +process.env.SALT_ROUNDS);
    userInfo.userId = uuid.v4();
    const password = userInfo.password;
    userInfo.password = hash;

    // @todo move to separate API after having authorization mechanism applied
    if (options.generateToken || userData.isWhitelist) {
      userInfo.externalToken = sha256(`${userInfo.userId}${Date.now()}`);
      const periodInMilliseconds = 120 * 24 * 60 * 60 * 1000;
      const expireDate = new Date(
        new Date().getTime() + periodInMilliseconds
      ).getTime();
      userInfo.tokenExpireDate = expireDate;
    }

    await voterLib.createVoter(userInfo);
    return {
      email: userInfo.email,
      password,
      externalToken: userInfo.externalToken,
    };
  } catch (e) {
    await errorHandler(e);
    throw e;
  }
};

// Express middleware for creating users
export const createUser = async (req, res, next) => {
  try {
    const result = await createUserInternal(req.body, {
      generateToken: (req.data || {}).generateToken,
    });

    req.data = {
      ...req.data,
      ...result,
    };
    next();
  } catch (e) {
    res.send(response.failure(e));
  }
};

function loadUserFields(data = {}) {
  let {
    email,
    password,
    birthday,
    name,
    zipCode,
    phoneNumber,
    optIns,
    accountName,
    loginWithoutPass,
  } = data;
  zipCode = zipCode || false;
  phoneNumber = phoneNumber || false;

  const response = {
    error: '',
    extras: {},
  };

  const checks = [
    () => {
      if (
        typeof accountName !== 'string' ||
        !accountName.trim().length ||
        typeof email !== 'string' ||
        !email.trim().length ||
        typeof password !== 'string' ||
        !password.trim().length ||
        typeof birthday !== 'string' ||
        !birthday.trim().length ||
        typeof name !== 'string' ||
        !name.trim().length
      ) {
        return 'Missing required fields';
      }
      response.name = name;
      response.password = password;
      response.accountName = accountName;
      response.loginWithoutPass = loginWithoutPass;
    },
    () => {
      email = email.toLowerCase();
      const emailValidity = email.match(
        /^[a-z0-9'._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i
      );
      if (!emailValidity || !emailValidity.length) {
        return 'Invalid email';
      }
      response.email = email;
    },
    () => {
      const birthdayObj = moment(birthday);
      if (!birthdayObj.isValid()) {
        return 'Invalid date of birth';
      }
      const age = moment().diff(birthdayObj, 'year');
      if (age < 18) {
        return 'You must be at least 18 years old to play';
      }
      response.birthday = birthday;
    },
    () => {
      if (zipCode && isNaN(+zipCode)) {
        return 'Zip code must be an integer';
      }
      response.extras.zipCode = +zipCode;
    },
    () => {
      if (phoneNumber && isNaN(+phoneNumber)) {
        return 'Phone number must be an integer';
      }
      response.extras.phoneNumber = +phoneNumber;
    },
    () => {
      const maxOptIns = 5;
      if (!optIns) return;
      try {
        optIns = JSON.parse(optIns);
        if (typeof optIns !== 'object' || !Array.isArray(optIns)) {
          return 'optIns format invalid';
        }
        response.extras.optIns = optIns.slice(0, maxOptIns);
      } catch (e) {
        console.log('corrupted optIns JSON');
        return 'optIns format invalid';
      }
    },
  ];

  for (let i = 0; i < checks.length; ++i) {
    response.error = checks[i]();
    if (response.error) break;
  }
  return response;
}

export const attachGenerateRequest = async (req, res, next) => {
  req.data = {
    ...req.data,
    generateToken: true,
  };
  next();
};

const loginOrSignUp = async ({ email, group, fullName, accountName }) => {
  try {
    return await loginAsync(email, `${group}${email}${fullName}`);
  } catch (e) {
    const users = await voterLib.checkDuplicateNames(fullName);
    const n = users.length ? ` ${users.length + 1}` : '';
    const userData = {
      email: email,
      password: `${group}${email}${fullName}`,
      name: `${fullName}${n}`,
      birthday: '1970-01-01',
      accountName,
    };
    await createUserInternal(userData);
    return await loginAsync(email, `${group}${email}${fullName}`);
  }
};

export const loginByEncryptedData = async (req, res) => {
  try {
    const { query } = req.body;
    const { accountName, group } = req.params;
    if (!query) {
      throw new BallotError({
        message: 'Not authorized',
        id: 'LOGIN_BY_ENCRYPTED_DATA_MISSING',
        statusCode: 401,
      });
    }
    console.log('cryptoLib.decrypt', cryptoLib.decrypt);
    const {
      Email: email,
      FirstName: firstName,
      LastName: lastName,
    } = await cryptoLib.decrypt(query);

    const fullName = `${firstName} ${lastName}`;
    res.send(
      response.success(
        await loginOrSignUp({ email, group, fullName, accountName })
      )
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const registerAndGenerateToken = [
  attachGenerateRequest,
  createUser,
  (req, res) =>
    res.json(
      response.success({
        token: (req.data || {}).externalToken || null,
      })
    ),
];

export default {
  voterHandler: authorize('voter'),
  voterHandlerOptional: authorize('voter', true),
  appUserHandler: authorize('appUser'),
};
