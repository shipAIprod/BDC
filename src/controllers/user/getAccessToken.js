import MediumToken from '../../models/medium_token';

/**
 * Gets the access token by the given userId and medium token
 * There is no return value if one of the arguments is missing
 * @param userId
 * @param mediumId
 * @param callback
 */
export default async (userId, mediumId) =>
  (userId && mediumId) ?
  (await MediumToken.findOne({
    where: {
      userId,
      mediumId
    },
    raw: true
  })).token
  : Promise.reject(new Error('missing_params'));