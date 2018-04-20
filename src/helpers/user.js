export function censorUserData(user, relaxed) {
  delete user.password;
  delete user.salt;
  delete user.date_updated;
  delete user.active;
  delete user.externalToken;
  if(!relaxed) {
    delete user.planId;
    delete user.email;
    delete user.name;
    delete user.date_created;
  }

  return user;
}
