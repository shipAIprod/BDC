import * as userLib from '../../lib/user';
import * as userTokenLib from '../../lib/userToken';

// Ownership checks for the /api/user/:accountName/token routes.
//
// They run AFTER authorizeAppUser, so req.user is the decoded dashboard JWT. That
// JWT only carries { id, revision } (User.prototype.token in src/models/user.js),
// not an account name. So the account named in the URL is resolved with the same
// lookup the token handlers use, and its id is compared with the caller's id. This
// checks exactly the account the handler is about to act on.

const forbidden = (res) => res.status(403).json({ error: 'Forbidden' });

// The User model's primary key attribute is `id` (column `userId`). Fall back to
// `userId` in case the lookup ever returns a raw row.
const getAccountId = (account) => {
  if (!account) return NaN;
  return Number(account.id != null ? account.id : account.userId);
};

export const requireAccountOwner = async (req, res, next) => {
  try {
    const callerId = Number((req.user || {}).id);
    const { accountName } = req.params;
    if (!Number.isFinite(callerId) || typeof accountName !== 'string' || !accountName) {
      return forbidden(res);
    }

    const account = await userLib.getByAccountName(accountName);
    // An unknown account gets the same 403 as someone else's account, so these
    // routes can't be used to find out which account names exist.
    if (!account || getAccountId(account) !== callerId) {
      return forbidden(res);
    }

    req.accountOwner = account;
    return next();
  } catch (e) {
    // Fail closed: the handler never runs if the lookup fails.
    return next(e);
  }
};

// DELETE only. Must run after requireAccountOwner (it reads req.accountOwner).
export const requireUserTokenOfAccount = async (req, res, next) => {
  try {
    const userToken = await userTokenLib.getUserTokenById(req.params.userTokenId);
    // Unknown token: let the handler return its existing "Token not found".
    if (!userToken) {
      return next();
    }
    if (Number(userToken.userId) !== getAccountId(req.accountOwner)) {
      return forbidden(res);
    }
    return next();
  } catch (e) {
    return next(e);
  }
};
