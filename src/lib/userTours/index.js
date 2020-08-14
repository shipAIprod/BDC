import UserTour from '../../models/user_tour';
import BallotError from '../../lib/errors/BallotError';

export const getUserTour = async (userId) => {
  try {
    return await UserTour.findOne({
      where: {
        userId,
      },
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_TOUR_FIND_ONE', status: 500 });
  }
};

export const saveUserTour = async ({ userId, tourData }) => {
  try {
    await UserTour.upsert({
      userId,
      tour: JSON.stringify(tourData),
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_SAVE_TOUR', statusCode: 500 });
  }
};
