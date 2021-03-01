import tokenLib from '../../lib/token';

const createStore = (req, res) => {
  tokenLib.create(({ id, secret }) => {
    res.json({
      id,
      secret
    });
  });
};

const setMessage = (req, res) => {
  const { id, message } = req.body;
  if (typeof id !== 'string' ||
    id.length !== 36 ||
    typeof message !== 'string' ||
    message.length > 255) {
    return res.status(404).end();
  }

  tokenLib.setMessage({ id, message }, (err) =>
    res.status(err ? 404 : 200).end()
  );
};

const getMessage = (req, res) => {
  const { id, secret } = req.query;
  if (typeof id !== 'string' ||
    id.length !== 36 ||
    typeof secret !== 'string' ||
    secret.length !== 96) {
    return res.status(401).end();
  }
  tokenLib.getMessage({ id, secret }, (err, message) =>
    err ? res.status(err.code).end() : res.json(message)
  );
};

export default {
  create: createStore,
  setMessage,
  getMessage
};
