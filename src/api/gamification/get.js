import controls from '../../controllers/gamification';

const settings = (req, res) => {
  controls.getSettings(req.user.id, (err, data) => {
    if (err) {
      return res.status(400).end();
    }
    res.json(data);
  });
};

export default {
  settings
};