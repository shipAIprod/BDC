import controller from '../../controllers/auth/tokenStore';

const createStore = (req, res) => {
  controller.create(({id, secret}) => {
    res.json({
      id,
      secret
    });
  });
};

const setToken = (req, res) => {
  const { id, token } = req.body;
  if(typeof id !== 'string' ||
      id.length !== 36 ||
     typeof token !== 'string' ||
      token.length > 255) {
    return res.status(404).end();
  }
  controller.setToken((err) =>
    res.status(err ? 404 : 200).end()
  );
};

const getToken = (req, res) => {
  const { id, secret } = req.query;
  if(typeof id !== 'string' ||
      id.length !== 36 ||
     typeof secret !== 'string' ||
      secret.length !== 96) {
    return res.status(404).end();
  }
  controller.getToken({ id, secret }, (err, token) =>
    err ? res.status(404).end() : res.json({ token })
  );
};

export default {
  create: createStore,
  setToken,
  getToken
};