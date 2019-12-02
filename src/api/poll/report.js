import * as PollReportController from '../../controllers/poll/report';
import hash from "hash.js";

const getReport =  async (req, res) => {
  const period = req.params.period;
  const polls = await PollReportController.sendReport(period);
  res.json(polls);
};

const isAuthTokenValid = (req, res, next) => {
  const token = hash.sha256().update(req.get('token')).digest('hex');
  token === process.env.CRON_AUTH_TOKEN_HASH ? next() : res.status(401).end();
};

export default {
  isAuthTokenValid,
  getReport
}
