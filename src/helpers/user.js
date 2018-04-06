export function normalizeUserData(user) {
  const userData = user.dataValues;
  delete userData.password;
  delete userData.salt;
  delete userData.date_created;
  delete userData.date_updated;
  delete userData.planId;
  delete userData.active;
  delete userData.email;
  delete userData.externalToken;
  delete userData.name;
  return userData;
}
