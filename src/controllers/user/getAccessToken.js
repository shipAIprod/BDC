import MediumToken from '../../models/medium_token';

/**
 * Gets the access token by the given userId and medium token
 * There is no return value if one of the arguments is missing
 * @param userId
 * @param mediumId
 * @param callback
 */
export default (userId, mediumId, callback) => {
  if (!userId || !mediumId || !callback || typeof callback !== 'function') return;
  MediumToken.findOne({where: {userId, mediumId}}).then((mediumData) => {
    if (mediumData && mediumData.token) {
      callback(false, mediumData.token);
    } else {
      callback(true, null);
    }
  }).catch((err) => {
    console.log(err);
    callback(true, null);
  });
};
