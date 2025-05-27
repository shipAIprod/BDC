import User from '../../models/user';
import BallotError from '../../lib/errors/BallotError';

export const add = async ({
  planLimit,
  planId,
  userId,
  accountName,
  email,
  planActivatingDate,
  planLengthName,
  newUser,
  ...otherProps
}) => {
  try {
    const [user, created] = await User.findOrCreate({
      where: { userId: +userId },
      defaults: {
        userId: +userId,
        accountName,
        planLimit,
        planActivatingDate,
        planLengthName,
        planId,
        email,
        responseCount: 0,
        phoneNumber: 0,
        notification: {},
        timeZone: 'UTC',
        ...otherProps,
      },
    });

    if (!created) {
      // Update existing user
      await User.update(
        {
          accountName,
          planLimit,
          planActivatingDate,
          planLengthName,
          planId,
          email,
          ...otherProps,
        },
        {
          where: { userId: +userId },
        },
      );

      // Fetch updated user
      const updatedUser = await User.findByPk(+userId);
      return updatedUser.get({ plain: true });
    }

    return user.get({ plain: true });
  } catch (e) {
    throw new BallotError({ message: e, id: 'ADD_USER_INFO', status: 500 });
  }
};

export const setLastActiveTemplate = async ({ userId, pollId, templateName }) => {
  try {
    await User.update(
      {
        lastActiveTemplate: templateName,
        lastWebPollId: pollId,
      },
      {
        where: { userId: +userId },
      },
    );
    const updatedUser = await User.findByPk(+userId);
    return updatedUser.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_LAST_ACTIVE_TEMPLATE',
      status: 500,
    });
  }
};

export const getByAccountName = async (accountName) => {
  try {
    const user = await User.findOne({
      where: { accountName },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ACCOUNT_NAME',
      statusCode: 400,
    });
  }
};

export const get = async (userId) => {
  try {
    const user = await User.findByPk(+userId);
    return user ? user.get({ plain: true }) : {};
  } catch (e) {
    throw new BallotError({ message: e, id: 'ADD_USER_INFO', status: 500 });
  }
};

export const update = async ({ userId, ...props }) => {
  try {
    await User.update(props, {
      where: { userId: +userId },
    });
    const updatedUser = await User.findByPk(+userId);
    return updatedUser.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_USER_INFO',
      statusCode: 500,
    });
  }
};

export const updateEmail = async ({ userId, email }) => {
  try {
    await User.update({ email }, { where: { userId: +userId } });
    const updatedUser = await User.findByPk(+userId);
    return updatedUser.get({ plain: true });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_EMAIL',
      status: 500,
    });
  }
};
