const addUserId = (req, res, next) => {
  try {
    const userId = req.body.userId || req.params.userId;
    if (!userId) throw new Error();
    req.user = { id: userId };
    next();
  } catch (error) {
    return res.status(400).json('User is not defined');
  }
};

const outputSuccess = (req, res) => res.json({ name: req.body.name });

export default {
  addUserId,
  outputSuccess
}
