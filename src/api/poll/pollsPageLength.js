import userSettings from '../../controllers/user/settings';

export const get = async (req, res, next) => {
  try {
    const length = await userSettings.pollsPerPage.get(req.user.id);
    res.json(length || null);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  const { length } = req.body;
  if (typeof length !== 'number') {
    return res.sendStatus(400);
  }
  try {
    await userSettings.pollsPerPage.update(req.user.id, length);
    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
};
