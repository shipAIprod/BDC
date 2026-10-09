import config from '../../config/environment';
import {
  runDailyVoteSummary,
  isCronTokenValid,
  dashboardOriginFromResetLink,
} from '../../lib/notifications/dailyVoteSummary';

export { isCronTokenValid };

export const run = async (req, res, next) => {
  try {
    await runDailyVoteSummary({
      now: new Date(),
      dashboardOrigin: dashboardOriginFromResetLink(config.passwordResetLink),
    });
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};
