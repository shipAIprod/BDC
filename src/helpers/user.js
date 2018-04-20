export function normalizeUserData(user) {
  delete user.password;
  delete user.salt;
  delete user.date_created;
  delete user.date_updated;
  delete user.planId;
  delete user.active;
  delete user.email;
  delete user.externalToken;
  delete user.name;
  return user;
}
