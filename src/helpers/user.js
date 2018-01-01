export function normalizeUserData(user) {
  const userData = user;
  delete userData.dataValues.password;
  delete userData.dataValues.salt;
  return userData;
}
