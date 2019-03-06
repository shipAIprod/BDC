import userSettings from '../../controllers/user/settings';

const get = async (req, res) => {
  try {
    const length = await userSettings.pollsPerPage.get(req.user.id);
    res.json(length ? length : null);
  } catch(e) {
    console.log('Failed to get pollsPerPage', e);
    res.status(500).end();
  }
};

const update = async (req, res) => {
  const { length } = req.body;
  if(typeof length !== 'number') {
    return res.status(400).end();
  }
  try {
    await userSettings.pollsPerPage.update(req.user.id, length);
    res.status(200).end();
  } catch(e) {
    console.log('Failed to update pollsPerPage', e);
    res.status(500).end();
  }
};


export default {
  get,
  update
};