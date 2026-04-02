/**
 * Derives display name for leaderboard and exports.
 * Email-only (password-free) users who have no explicit name get the local part of their email.
 * @param {Object} user - AuthenticationUser { name, email, loginWithoutPass }
 * @returns {String}
 */
export const getDisplayName = (user) => {
  const name = user && user.name;
  if (name && name !== 'Anonymous') return name;
  if (user && user.loginWithoutPass && user.email) {
    const local = user.email.split('@')[0];
    if (local) return local;
  }
  return 'Anonymous';
};
