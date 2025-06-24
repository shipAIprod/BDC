const authenticationUser = require('../lib/authenticationUser');
const BallotError = require('../lib/BallotError');
const errorHandler = require('../lib/errorHandler');
const uuid = require('uuid');
const bcrypt = require('bcryptjs');
const login = require('./signin').loginAsync;
const moment = require('moment');
const voterLib = require('../lib/voter');
const response = require('../lib/response');
const { sha256 } = require('../utils/hash');
const jwt = require('jsonwebtoken');

module.exports.handler = async (req, res) => {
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

    const existingUser = await authenticationUser.findUserByEmailAndAccount(
      userInfo.email,
      userInfo.accountName,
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
          },
        );

        voterLib.saveLastLoginDate(existingUser.userId);
        res.send(
          response.success({
            authorization_token: token,
            id: existingUser.userId,
          }),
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
    res.send(response.success(await login(userInfo.email, password, userInfo.accountName)));
  } catch (e) {
    res.send(response.failure(e));
  }
};

// @todo use async function also for simple signup
const createUser = async (event, res) => {
  try {
    const userInfo = loadUserFields(JSON.parse(event.body));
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
    if ((event.data || {}).generateToken) {
      userInfo.externalToken = sha256(`${userInfo.userId}${Date.now()}`);
      const periodInMilliseconds = 120 * 24 * 60 * 60 * 1000;
      const expireDate = new Date(new Date().getTime() + periodInMilliseconds).getTime();
      userInfo.tokenExpireDate = expireDate;
    }

    await voterLib.createVoter(userInfo);
    event.data = {
      ...event.data,
      email: userInfo.email,
      password,
      externalToken: userInfo.externalToken,
    };
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

module.exports.createUser = createUser;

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
      const emailValidity = email.match(/^[a-z0-9'._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);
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

const attachGenerateRequest = async (event) => {
  event.data = {
    ...event.data,
    generateToken: true,
  };
};

exports.registerAndGenerateToken = [
  attachGenerateRequest,
  createUser,
  (req, res) =>
    res.json(
      response.success({
        token: (req.data || {}).externalToken || null,
      }),
    ),
];
