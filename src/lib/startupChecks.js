// Startup sanity checks. These only log; a misconfiguration here must never stop
// the server from starting.

// authorizeAppUser (src/ballot-api-core/controllers/auth/handler.js) verifies
// dashboard JWTs with APP_USER_JWT_SECRET, while dashboard login signs them with
// JWT_SECRET (config.jwt.secret). If the two drift apart, every route behind
// authorizeAppUser rejects every dashboard user with 401.
export const checkJwtSecrets = (env = process.env, logger = console) => {
  const appUserSecret = env.APP_USER_JWT_SECRET;
  const dashboardSecret = env.JWT_SECRET;
  if (appUserSecret === dashboardSecret) {
    return true;
  }

  // Name the unset variables, but never log secret values.
  const unset = [];
  if (!appUserSecret) unset.push('APP_USER_JWT_SECRET');
  if (!dashboardSecret) unset.push('JWT_SECRET');

  logger.error(
    '[startup] APP_USER_JWT_SECRET and JWT_SECRET are not equal' +
      (unset.length ? ` (unset: ${unset.join(', ')})` : '') +
      '. authorizeAppUser verifies dashboard tokens with APP_USER_JWT_SECRET, but' +
      ' dashboard login signs them with JWT_SECRET, so routes protected by' +
      ' authorizeAppUser will reject dashboard users.',
  );
  return false;
};
