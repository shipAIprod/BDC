import UserTour from '../../models/user_tour';
import BallotError from '../../lib/errors/BallotError';

export const getUserTour = async (userId) => {
  try {
    return await UserTour.findOne({
      where: {
        userId,
      },
    });
  } catch (err) {
    throw new BallotError({
      id: 'USER_TOUR_FIND_ONE',
      message: err,
      status: 500
    });
  }
};

export const saveUserTour = async (userId, tourData) => {
  try {
    await UserTour.upsert({
      userId,
      tour: JSON.stringify(tourData),
    });
  } catch (err) {
    throw new BallotError({
      id: 'USER_SAVE_TOUR',
      message: err,
      statusCode: 500
    });
  }
};
