import controls from '../../controllers/gamification';

const enable = (req, res) => {
  if(typeof req.body.state !== 'boolean') {
    return res.status(400).end();
  }
  controls.enable(req.body.state, req.user.id, (err) => {
    err && console.log('Failed to enable gamification:', err);
    res.status(err ? 400 : 200).end();
  });
};

const leaderboardEnable = (req, res) => {
  if(typeof req.body.state !== 'boolean') {
    return res.status(400).end();
  }
  controls.leaderboardEnable(req.body.state, req.user.id, (err) => {
    err && console.log('Failed to enable gamification leaderboard:', err);
    res.status(err ? 400 : 200).end();
  });
};

const getSettings = async (req, res, next) => {
  try {
    const gameSettings = await controls.getSettings(req.user.id);
    res.send(gameSettings);
  } catch (err) {
    next(err);
  }
};

export default {
  enable,
  leaderboardEnable,
  getSettings
};